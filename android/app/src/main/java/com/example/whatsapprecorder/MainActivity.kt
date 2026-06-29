package com.example.whatsapprecorder

import android.Manifest
import android.app.Activity
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.media.projection.MediaProjectionManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.os.Handler
import android.os.Looper
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import com.example.whatsapprecorder.databinding.ActivityMainBinding
import com.example.whatsapprecorder.databinding.ItemRecordingBinding
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding
    private var isRecording = false
    private var timerHandler = Handler(Looper.getMainLooper())
    private var startTime = 0L
    private var durationSeconds = 0L

    private val REQUEST_PERMISSIONS_CODE = 1001
    private val REQUEST_MEDIA_PROJECTION_CODE = 1002

    private lateinit var projectionManager: MediaProjectionManager
    private var recordingsList = ArrayList<File>()
    private lateinit var adapter: RecordingsAdapter

    // Receives updates from the Recording Service (timer, status)
    private val serviceReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            intent?.let {
                val action = it.action
                if (action == RecordingService.ACTION_UPDATE_STATUS) {
                    isRecording = it.getBooleanExtra(RecordingService.EXTRA_IS_RECORDING, false)
                    val statusText = it.getStringExtra(RecordingService.EXTRA_STATUS_TEXT) ?: "Ready"
                    durationSeconds = it.getLongExtra(RecordingService.EXTRA_DURATION_SECONDS, 0L)
                    
                    updateUI(isRecording, statusText)
                }
            }
        }
    }

    private val timerRunnable = object : Runnable {
        override fun run() {
            if (isRecording) {
                durationSeconds++
                val hours = durationSeconds / 3600
                val minutes = (durationSeconds % 3600) / 60
                val seconds = durationSeconds % 60
                binding.tvTimer.text = String.format(Locale.getDefault(), "%02d:%02d:%02d", hours, minutes, seconds)
                timerHandler.postDelayed(this, 1000)
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        setSupportActionBar(binding.toolbar)

        projectionManager = getSystemService(Context.MEDIA_PROJECTION_SERVICE) as MediaProjectionManager

        setupRecyclerView()
        loadRecordings()

        binding.btnStart.setOnClickListener {
            checkPermissionsAndStart()
        }

        binding.btnStop.setOnClickListener {
            stopRecordingService()
        }

        binding.btnRefresh.setOnClickListener {
            loadRecordings()
            Toast.makeText(this, "Recordings refreshed", Toast.LENGTH_SHORT).show()
        }

        // Register local status broadcast receiver
        val filter = IntentFilter(RecordingService.ACTION_UPDATE_STATUS)
        registerReceiver(serviceReceiver, filter, Context.RECEIVER_EXPORTED)
        
        // Sync layout state in case service is already running on recreate
        checkServiceState()
    }

    override fun onResume() {
        super.onResume()
        checkServiceState()
    }

    override fun onDestroy() {
        super.onDestroy()
        unregisterReceiver(serviceReceiver)
        timerHandler.removeCallbacks(timerRunnable)
    }

    private fun checkServiceState() {
        val checkIntent = Intent(this, RecordingService::class.java).apply {
            action = RecordingService.ACTION_QUERY_STATE
        }
        startService(checkIntent)
    }

    private fun updateUI(recording: Boolean, statusText: String) {
        isRecording = recording
        binding.tvStatus.text = "Status: $statusText"
        
        if (recording) {
            binding.btnStart.isEnabled = false
            binding.btnStop.isEnabled = true
            timerHandler.removeCallbacks(timerRunnable)
            timerHandler.post(timerRunnable)
        } else {
            binding.btnStart.isEnabled = true
            binding.btnStop.isEnabled = false
            timerHandler.removeCallbacks(timerRunnable)
            binding.tvTimer.text = "00:00:00"
            durationSeconds = 0
            loadRecordings()
        }
    }

    private fun checkPermissionsAndStart() {
        val permissions = mutableListOf(
            Manifest.permission.RECORD_AUDIO
        )

        // Android 13+ requires Notification permissions
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            permissions.add(Manifest.permission.POST_NOTIFICATIONS)
        }

        // Legacy compatibility storage permissions
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            permissions.add(Manifest.permission.WRITE_EXTERNAL_STORAGE)
            permissions.add(Manifest.permission.READ_EXTERNAL_STORAGE)
        }

        val missingPermissions = permissions.filter {
            ContextCompat.checkSelfPermission(this, it) != PackageManager.PERMISSION_GRANTED
        }

        if (missingPermissions.isNotEmpty()) {
            ActivityCompat.requestPermissions(
                this,
                missingPermissions.toTypedArray(),
                REQUEST_PERMISSIONS_CODE
            )
        } else {
            requestMediaProjection()
        }
    }

    private fun requestMediaProjection() {
        startActivityForResult(
            projectionManager.createScreenCaptureIntent(),
            REQUEST_MEDIA_PROJECTION_CODE
        )
    }

    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == REQUEST_PERMISSIONS_CODE) {
            val allGranted = grantResults.isNotEmpty() && grantResults.all { it == PackageManager.PERMISSION_GRANTED }
            if (allGranted) {
                requestMediaProjection()
            } else {
                Toast.makeText(
                    this,
                    "Permissions (Microphone & Notifications) are mandatory to capture calls.",
                    Toast.LENGTH_LONG
                ).show()
            }
        }
    }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == REQUEST_MEDIA_PROJECTION_CODE) {
            if (resultCode == Activity.RESULT_OK && data != null) {
                startRecordingService(resultCode, data)
            } else {
                Toast.makeText(
                    this,
                    "Screen recording permission denied. Cannot capture internal call audio.",
                    Toast.LENGTH_LONG
                ).show()
            }
        }
    }

    private fun startRecordingService(resultCode: Int, data: Intent) {
        val serviceIntent = Intent(this, RecordingService::class.java).apply {
            action = RecordingService.ACTION_START_RECORDING
            putExtra(RecordingService.EXTRA_RESULT_CODE, resultCode)
            putExtra(RecordingService.EXTRA_RESULT_DATA, data)
        }
        ContextCompat.startForegroundService(this, serviceIntent)
    }

    private fun stopRecordingService() {
        val serviceIntent = Intent(this, RecordingService::class.java).apply {
            action = RecordingService.ACTION_STOP_RECORDING
        }
        startService(serviceIntent)
    }

    private fun setupRecyclerView() {
        adapter = RecordingsAdapter(recordingsList, 
            onPlaySubmix = { file -> playAudio(file) },
            onPlayMic = { file -> playAudio(file) },
            onShare = { file -> shareAudio(file) },
            onDelete = { file -> confirmDelete(file) }
        )
        binding.rvRecordings.layoutManager = LinearLayoutManager(this)
        binding.rvRecordings.adapter = adapter
    }

    private fun loadRecordings() {
        val directory = getExternalFilesDir(null)
        recordingsList.clear()
        
        if (directory != null && directory.exists()) {
            val files = directory.listFiles { _, name -> 
                name.endsWith(".m4a") && !name.contains("_playing")
            }
            if (files != null) {
                files.sortByDescending { it.lastModified() }
                recordingsList.addAll(files)
            }
        }

        if (recordingsList.isEmpty()) {
            binding.tvEmpty.visibility = View.VISIBLE
            binding.rvRecordings.visibility = View.GONE
        } else {
            binding.tvEmpty.visibility = View.GONE
            binding.rvRecordings.visibility = View.VISIBLE
        }
        adapter.notifyDataSetChanged()
    }

    private fun playAudio(file: File) {
        try {
            val intent = Intent(Intent.ACTION_VIEW).apply {
                val uri = FileProvider.getUriForFile(
                    this@MainActivity,
                    "${applicationContext.packageName}.fileprovider",
                    file
                )
                setDataAndType(uri, "audio/*")
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            startActivity(intent)
        } catch (e: Exception) {
            Toast.makeText(this, "No music player found or playback failed.", Toast.LENGTH_SHORT).show()
        }
    }

    private fun shareAudio(file: File) {
        try {
            val uri = FileProvider.getUriForFile(
                this,
                "${applicationContext.packageName}.fileprovider",
                file
            )
            val shareIntent = Intent(Intent.ACTION_SEND).apply {
                type = "audio/*"
                putExtra(Intent.EXTRA_STREAM, uri)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            startActivity(Intent.createChooser(shareIntent, "Share Call Recording"))
        } catch (e: Exception) {
            Toast.makeText(this, "Could not share file.", Toast.LENGTH_SHORT).show()
        }
    }

    private fun confirmDelete(file: File) {
        AlertDialog.Builder(this)
            .setTitle("Delete Recording")
            .setMessage("Are you sure you want to delete this file?")
            .setPositiveButton("Delete") { _, _ ->
                if (file.delete()) {
                    Toast.makeText(this, "File deleted", Toast.LENGTH_SHORT).show()
                    loadRecordings()
                } else {
                    Toast.makeText(this, "Failed to delete file", Toast.LENGTH_SHORT).show()
                }
            }
            .setNegativeButton("Cancel", null)
            .show()
    }

    inner class RecordingsAdapter(
        private val list: List<File>,
        private val onPlaySubmix: (File) -> Unit,
        private val onPlayMic: (File) -> Unit,
        private val onShare: (File) -> Unit,
        private val onDelete: (File) -> Unit
    ) : RecyclerView.Adapter<RecordingsAdapter.ViewHolder>() {

        inner class ViewHolder(val bindingItem: ItemRecordingBinding) : RecyclerView.ViewHolder(bindingItem.root)

        override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
            val b = ItemRecordingBinding.inflate(LayoutInflater.from(parent.context), parent, false)
            return ViewHolder(b)
        }

        override fun onBindViewHolder(holder: ViewHolder, position: Int) {
            val file = list[position]
            val fileName = file.name
            
            holder.bindingItem.tvFileName.text = fileName
            
            val lastModified = file.lastModified()
            val sdf = SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.getDefault())
            holder.bindingItem.tvDateTime.text = sdf.format(Date(lastModified))

            val kb = file.length() / 1024
            val sizeStr = if (kb > 1024) String.format("%.1f MB", kb / 1024.0) else "$kb KB"
            holder.bindingItem.tvFileSize.text = "Size: $sizeStr"

            holder.bindingItem.btnPlaySubmix.setOnClickListener {
                if (file.name.contains("_MIC")) {
                    val partnerName = file.absolutePath.replace("_MIC", "_SUBMIX")
                    val partnerFile = File(partnerName)
                    if (partnerFile.exists()) onPlaySubmix(partnerFile)
                    else Toast.makeText(this@MainActivity, "Speaker track file missing.", Toast.LENGTH_SHORT).show()
                } else {
                    onPlaySubmix(file)
                }
            }

            holder.bindingItem.btnPlayMic.setOnClickListener {
                if (file.name.contains("_SUBMIX")) {
                    val partnerName = file.absolutePath.replace("_SUBMIX", "_MIC")
                    val partnerFile = File(partnerName)
                    if (partnerFile.exists()) onPlayMic(partnerFile)
                    else Toast.makeText(this@MainActivity, "Mic voice track file missing.", Toast.LENGTH_SHORT).show()
                } else {
                    onPlayMic(file)
                }
            }

            holder.bindingItem.btnShare.setOnClickListener { onShare(file) }
            holder.bindingItem.btnDelete.setOnClickListener { onDelete(file) }
        }

        override fun getItemCount(): Int = list.size
    }
}
