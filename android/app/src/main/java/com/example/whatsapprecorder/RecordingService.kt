package com.example.whatsapprecorder

import android.annotation.SuppressLint
import android.app.Activity
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioPlaybackCaptureConfiguration
import android.media.AudioRecord
import android.media.MediaRecorder
import android.media.projection.MediaProjection
import android.media.projection.MediaProjectionManager
import android.os.Build
import android.os.Environment
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.util.Log
import androidx.core.app.NotificationCompat
import java.io.File
import java.io.FileOutputStream
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import kotlin.concurrent.thread

class RecordingService : Service() {

    companion object {
        private const val TAG = "RecordingService"
        private const val NOTIFICATION_ID = 5001
        private const val CHANNEL_ID = "WhatsAppRecorderChannel"

        const val ACTION_START_RECORDING = "com.example.whatsapprecorder.START"
        const val ACTION_STOP_RECORDING = "com.example.whatsapprecorder.STOP"
        const val ACTION_QUERY_STATE = "com.example.whatsapprecorder.QUERY_STATE"
        const val ACTION_UPDATE_STATUS = "com.example.whatsapprecorder.UPDATE_STATUS"

        const val EXTRA_RESULT_CODE = "result_code"
        const val EXTRA_RESULT_DATA = "result_data"
        const val EXTRA_IS_RECORDING = "is_recording"
        const val EXTRA_STATUS_TEXT = "status_text"
        const val EXTRA_DURATION_SECONDS = "duration_seconds"
    }

    private var isRecording = false
    private var durationSeconds = 0L
    private var handler = Handler(Looper.getMainLooper())
    private var mediaProjection: MediaProjection? = null

    private var micRecorder: MediaRecorder? = null
    private var submixRecord: AudioRecord? = null
    private var isSubmixRecording = false
    private var submixOutputFile: File? = null
    private var submixThread: Thread? = null

    private var currentTimestamp: String = ""

    private val timerRunnable = object : Runnable {
        override fun run() {
            if (isRecording) {
                durationSeconds++
                broadcastState("Recording (speaker active)", durationSeconds)
                handler.postDelayed(this, 1000)
            }
        }
    }

    override fun onCreate() {
        super.onCreate()
        createNotificationChannel()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        intent?.let {
            val action = it.action
            when (action) {
                ACTION_START_RECORDING -> {
                    val resultCode = it.getIntExtra(EXTRA_RESULT_CODE, Activity.RESULT_CANCELED)
                    val resultData = it.getParcelableExtra<Intent>(EXTRA_RESULT_DATA)
                    if (resultCode == Activity.RESULT_OK && resultData != null) {
                        startRecording(resultCode, resultData)
                    }
                }
                ACTION_STOP_RECORDING -> {
                    stopRecording()
                }
                ACTION_QUERY_STATE -> {
                    val statusText = if (isRecording) "Recording (speaker active)" else "Ready"
                    broadcastState(statusText, durationSeconds)
                }
            }
        }
        return START_NOT_STICKY
    }

    override fun onBind(intent: Intent?): IBinder? = null

    private fun startRecording(resultCode: Int, resultData: Intent) {
        if (isRecording) return

        currentTimestamp = SimpleDateFormat("yyyyMMdd_HHmmss", Locale.getDefault()).format(Date())
        
        val notification = createNotification("Preparing Recorder...")
        startForeground(NOTIFICATION_ID, notification)

        val projectionManager = getSystemService(Context.MEDIA_PROJECTION_SERVICE) as MediaProjectionManager
        mediaProjection = projectionManager.getMediaProjection(resultCode, resultData)

        if (mediaProjection == null) {
            Log.e(TAG, "Failed to get MediaProjection")
            stopForeground(true)
            stopSelf()
            return
        }

        try {
            isRecording = true
            durationSeconds = 0

            setupMicRecorder()
            micRecorder?.start()

            setupSubmixAudioRecord()
            startSubmixCaptureThread()

            updateNotification("Recording active. Tap Stop to save.")
            timerRunnable.run()

        } catch (e: Exception) {
            Log.e(TAG, "Recording initiation error", e)
            stopRecording()
        }
    }

    private fun stopRecording() {
        if (!isRecording) return

        isRecording = false
        isSubmixRecording = false
        handler.removeCallbacks(timerRunnable)

        try {
            micRecorder?.stop()
        } catch (e: Exception) {
            Log.e(TAG, "Mic record stop error", e)
        } finally {
            micRecorder?.release()
            micRecorder = null
        }

        try {
            submixThread?.join(1000)
            submixRecord?.stop()
        } catch (e: Exception) {
            Log.e(TAG, "Submix record stop error", e)
        } finally {
            submixRecord?.release()
            submixRecord = null
            submixThread = null
        }

        mediaProjection?.stop()
        mediaProjection = null

        broadcastState("Ready", 0)
        stopForeground(true)
        stopSelf()
    }

    private fun setupMicRecorder() {
        val storageDir = getExternalFilesDir(null)
        val micFile = File(storageDir, "REC_${currentTimestamp}_MIC.m4a")
        
        micRecorder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            MediaRecorder(this)
        } else {
            @Suppress("DEPRECATION")
            MediaRecorder()
        }.apply {
            setAudioSource(MediaRecorder.AudioSource.MIC)
            setOutputFormat(MediaRecorder.OutputFormat.MPEG_4)
            setAudioEncoder(MediaRecorder.AudioEncoder.AAC)
            setAudioSamplingRate(44100)
            setAudioEncodingBitRate(128000)
            setOutputFile(micFile.absolutePath)
            prepare()
        }
    }

    @SuppressLint("MissingPermission")
    private fun setupSubmixAudioRecord() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            Log.e(TAG, "System Audio Playback capture requires Android 10 (Q) or higher.")
            return
        }

        val projection = mediaProjection ?: return

        val captureConfig = AudioPlaybackCaptureConfiguration.Builder(projection)
            .addMatchingUsage(AudioAttributes.USAGE_MEDIA)
            .addMatchingUsage(AudioAttributes.USAGE_VOICE_COMMUNICATION)
            .build()

        val audioFormat = AudioFormat.Builder()
            .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
            .setSampleRate(16000)
            .setChannelMask(AudioFormat.CHANNEL_IN_MONO)
            .build()

        val bufferSize = AudioRecord.getMinBufferSize(16000, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT) * 2

        submixRecord = AudioRecord.Builder()
            .setAudioFormat(audioFormat)
            .setBufferSizeInBytes(bufferSize)
            .setAudioPlaybackCaptureConfig(captureConfig)
            .build()
    }

    private fun startSubmixCaptureThread() {
        val audioRecord = submixRecord ?: return
        val storageDir = getExternalFilesDir(null)
        submixOutputFile = File(storageDir, "REC_${currentTimestamp}_SUBMIX.m4a")

        isSubmixRecording = true
        audioRecord.startRecording()

        submixThread = thread(start = true) {
            val rawFile = File(storageDir, "temp_submix.raw")
            val buffer = ByteArray(2048)
            var fos: FileOutputStream? = null

            try {
                fos = FileOutputStream(rawFile)
                while (isSubmixRecording) {
                    val readBytes = audioRecord.read(buffer, 0, buffer.size)
                    if (readBytes > 0) {
                        fos.write(buffer, 0, readBytes)
                    }
                }
            } catch (e: Exception) {
                Log.e(TAG, "Raw file capture error", e)
            } finally {
                try {
                    fos?.close()
                } catch (e: Exception) {}
            }

            val wavFile = File(storageDir, "REC_${currentTimestamp}_SUBMIX.m4a")
            convertRawToWav(rawFile, wavFile, 16000)
            rawFile.delete()
        }
    }

    private fun convertRawToWav(rawFile: File, wavFile: File, sampleRate: Int) {
        val totalAudioLen = rawFile.length()
        val totalDataLen = totalAudioLen + 36
        val longSampleRate = sampleRate.toLong()
        val channels = 1
        val byteRate = 16 * sampleRate * channels / 8

        val header = ByteArray(44)
        header[0] = 'R'.toByte() // RIFF
        header[1] = 'I'.toByte()
        header[2] = 'F'.toByte()
        header[3] = 'F'.toByte()
        header[4] = (totalDataLen and 0xff).toByte()
        header[5] = ((totalDataLen shr 8) and 0xff).toByte()
        header[6] = ((totalDataLen shr 16) and 0xff).toByte()
        header[7] = ((totalDataLen shr 24) and 0xff).toByte()
        header[8] = 'W'.toByte() // WAVE
        header[9] = 'A'.toByte()
        header[10] = 'V'.toByte()
        header[11] = 'E'.toByte()
        header[12] = 'f'.toByte() // fmt 
        header[13] = 'm'.toByte()
        header[14] = 't'.toByte()
        header[15] = ' '.toByte()
        header[16] = 16 // Header length (16 bytes)
        header[17] = 0
        header[18] = 0
        header[19] = 0
        header[20] = 1 // Format (1 is PCM)
        header[21] = 0
        header[22] = channels.toByte()
        header[23] = 0
        header[24] = (longSampleRate and 0xff).toByte()
        header[25] = ((longSampleRate shr 8) and 0xff).toByte()
        header[26] = ((longSampleRate shr 16) and 0xff).toByte()
        header[27] = ((longSampleRate shr 24) and 0xff).toByte()
        header[28] = (byteRate and 0xff).toByte()
        header[29] = ((byteRate shr 8) and 0xff).toByte()
        header[30] = ((byteRate shr 16) and 0xff).toByte()
        header[31] = ((byteRate shr 24) and 0xff).toByte()
        header[32] = (1 * 16 / 8).toByte() // block align
        header[33] = 0
        header[34] = 16 // bits per sample
        header[35] = 0
        header[36] = 'd'.toByte() // data
        header[37] = 'a'.toByte()
        header[38] = 't'.toByte()
        header[39] = 'a'.toByte()
        header[40] = (totalAudioLen and 0xff).toByte()
        header[41] = ((totalAudioLen shr 8) and 0xff).toByte()
        header[42] = ((totalAudioLen shr 16) and 0xff).toByte()
        header[43] = ((totalAudioLen shr 24) and 0xff).toByte()

        val out = FileOutputStream(wavFile)
        out.write(header, 0, 44)
        
        val buffer = ByteArray(2048)
        val fis = rawFile.inputStream()
        var len = fis.read(buffer)
        while (len != -1) {
            out.write(buffer, 0, len)
            len = fis.read(buffer)
        }
        fis.close()
        out.close()
    }

    private fun broadcastState(status: String, duration: Long) {
        val intent = Intent(ACTION_UPDATE_STATUS).apply {
            putExtra(EXTRA_IS_RECORDING, isRecording)
            putExtra(EXTRA_STATUS_TEXT, status)
            putExtra(EXTRA_DURATION_SECONDS, duration)
        }
        sendBroadcast(intent)
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "WhatsApp Recorder Status",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Shows WhatsApp call recorder active states"
            }
            val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            manager.createNotificationChannel(channel)
        }
    }

    private fun createNotification(content: String): Notification {
        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("WhatsApp Call Recorder")
            .setContentText(content)
            .setSmallIcon(android.R.drawable.ic_menu_save)
            .setOngoing(true)
            .build()
    }

    private fun updateNotification(content: String) {
        val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        manager.notify(NOTIFICATION_ID, createNotification(content))
    }
}
