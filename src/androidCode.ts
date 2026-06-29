/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface AndroidFile {
  path: string;
  name: string;
  language: 'kotlin' | 'xml' | 'groovy';
  description: string;
  content: string;
}

export const androidProjectFiles: AndroidFile[] = [
  {
    path: "app/build.gradle",
    name: "build.gradle (App level)",
    language: "groovy",
    description: "App-level Gradle configuration specifying SDK targets (Min 24, Target 34), dependencies, and packaging options.",
    content: `plugins {
    id 'com.android.application'
    id 'org.jetbrains.kotlin.android'
}

android {
    namespace 'com.example.whatsapprecorder'
    compileSdk 34

    defaultConfig {
        applicationId "com.example.whatsapprecorder"
        minSdk 24
        targetSdk 34
        versionCode 1
        versionName "1.0"

        testInstrumentationRunner "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            minifyEnabled false
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
    compileOptions {
        sourceCompatibility JavaVersion.VERSION_1_8
        targetCompatibility JavaVersion.VERSION_1_8
    }
    kotlinOptions {
        jvmTarget = '1.8'
    }
    buildFeatures {
        viewBinding true
    }
}

dependencies {
    implementation 'androidx.core:core-ktx:1.12.0'
    implementation 'androidx.appcompat:appcompat:1.6.1'
    implementation 'com.google.android.material:material:1.11.0'
    implementation 'androidx.constraintlayout:constraintlayout:2.1.4'
    
    // Testing libraries
    testImplementation 'junit:junit:4.13.2'
    androidTestImplementation 'androidx.test.ext:junit:1.1.5'
    androidTestImplementation 'androidx.test.espresso:espresso-core:3.5.1'
}`
  },
  {
    path: "app/src/main/AndroidManifest.xml",
    name: "AndroidManifest.xml",
    language: "xml",
    description: "Declares essential permissions (audio recording, storage access, foreground services, notifications) and registers the Activity and Service with correct service types.",
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.example.whatsapprecorder">

    <!-- Permissions required for audio capture -->
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    
    <!-- Required to start the recording background service -->
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PROJECTION" />
    
    <!-- Permissions for showing recording state in a notification (Android 13+) -->
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <!-- Storage permissions (Legacy compatibility for pre-Android 10) -->
    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="28" />
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.WhatsAppRecorder">
        
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:configChanges="orientation|screenSize"
            android:theme="@style/Theme.WhatsAppRecorder">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- Recording Service with mediaProjection service type (mandatory for Android 14) -->
        <service
            android:name=".RecordingService"
            android:enabled="true"
            android:exported="false"
            android:foregroundServiceType="mediaProjection" />
            
    </application>

</manifest>`
  },
  {
    path: "app/src/main/res/layout/activity_main.xml",
    name: "activity_main.xml",
    language: "xml",
    description: "Sleek WhatsApp-inspired layout containing the status card, interactive timer, recording action triggers, and the saved audio list.",
    content: `<?xml version="1.0" encoding="utf-8"?>
<androidx.constraintlayout.widget.ConstraintLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    xmlns:tools="http://schemas.android.com/tools"
    android:layout_width="match_match"
    android:layout_height="match_parent"
    android:background="#F0F2F5"
    tools:context=".MainActivity">

    <!-- WhatsApp Green Custom Toolbar Header -->
    <com.google.android.material.appbar.MaterialToolbar
        android:id="@+id/toolbar"
        android:layout_width="match_parent"
        android:layout_height="?attr/actionBarSize"
        android:background="#075E54"
        android:elevation="4dp"
        app:title="WhatsApp Call Recorder"
        app:titleTextColor="#FFFFFF"
        app:layout_constraintTop_toTopOf="parent" />

    <!-- Status Card -->
    <com.google.android.material.card.MaterialCardView
        android:id="@+id/statusCard"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_margin="16dp"
        app:cardBackgroundColor="#FFFFFF"
        app:cardCornerRadius="12dp"
        app:cardElevation="2dp"
        app:strokeWidth="0dp"
        app:layout_constraintTop_toBottomOf="@id/toolbar">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:orientation="vertical"
            android:padding="20dp"
            android:gravity="center">

            <TextView
                android:id="@+id/tvStatus"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="Status: Ready"
                android:textColor="#075E54"
                android:textSize="18sp"
                android:textStyle="bold" />

            <TextView
                android:id="@+id/tvTimer"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginTop="12dp"
                android:text="00:00:00"
                android:textColor="#25D366"
                android:textSize="36sp"
                android:fontFamily="sans-serif-medium" />

            <TextView
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginTop="8dp"
                android:text="To record high-quality calls, keep WhatsApp on Speaker Mode."
                android:textColor="#54656F"
                android:textSize="12sp"
                android:gravity="center" />
        </LinearLayout>
    </com.google.android.material.card.MaterialCardView>

    <!-- Controls Row -->
    <LinearLayout
        android:id="@+id/controlsLayout"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginHorizontal="16dp"
        android:layout_marginTop="16dp"
        android:orientation="horizontal"
        android:gravity="center"
        app:layout_constraintTop_toBottomOf="@id/statusCard">

        <!-- Start Recording Button -->
        <com.google.android.material.button.MaterialButton
            android:id="@+id/btnStart"
            android:layout_width="0dp"
            android:layout_height="56dp"
            android:layout_weight="1"
            android:layout_marginEnd="8dp"
            android:text="Start"
            android:textColor="#FFFFFF"
            android:textStyle="bold"
            app:backgroundTint="#075E54"
            app:cornerRadius="8dp"
            app:icon="@android:drawable/ic_media_play"
            app:iconTint="#FFFFFF" />

        <!-- Stop Recording Button -->
        <com.google.android.material.button.MaterialButton
            android:id="@+id/btnStop"
            android:layout_width="0dp"
            android:layout_height="56dp"
            android:layout_weight="1"
            android:layout_marginStart="8dp"
            android:text="Stop"
            android:textColor="#FFFFFF"
            android:textStyle="bold"
            app:backgroundTint="#D32F2F"
            app:cornerRadius="8dp"
            app:icon="@android:drawable/ic_media_stop"
            app:iconTint="#FFFFFF"
            android:enabled="false" />
    </LinearLayout>

    <LinearLayout
        android:id="@+id/recordingsHeaderLayout"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginHorizontal="16dp"
        android:layout_marginTop="24dp"
        android:orientation="horizontal"
        android:gravity="center_vertical"
        app:layout_constraintTop_toBottomOf="@id/controlsLayout">

        <TextView
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:text="My Recordings"
            android:textColor="#075E54"
            android:textSize="16sp"
            android:textStyle="bold" />

        <com.google.android.material.button.MaterialButton
            android:id="@+id/btnRefresh"
            style="@style/Widget.MaterialComponents.Button.TextButton"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="Refresh"
            android:textColor="#075E54"
            app:icon="@android:drawable/stat_notify_sync"
            app:iconTint="#075E54" />
    </LinearLayout>

    <!-- Recordings List -->
    <androidx.recyclerview.widget.RecyclerView
        android:id="@+id/rvRecordings"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_marginHorizontal="16dp"
        android:layout_marginTop="8dp"
        android:layout_marginBottom="16dp"
        app:layout_constraintBottom_toBottomOf="parent"
        app:layout_constraintTop_toBottomOf="@id/recordingsHeaderLayout" />

    <!-- Empty State View -->
    <TextView
        android:id="@+id/tvEmpty"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="No call recordings found yet."
        android:textColor="#54656F"
        android:textSize="14sp"
        app:layout_constraintBottom_toBottomOf="parent"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toBottomOf="@id/recordingsHeaderLayout" />

</androidx.constraintlayout.widget.ConstraintLayout>`
  },
  {
    path: "app/src/main/res/layout/item_recording.xml",
    name: "item_recording.xml",
    language: "xml",
    description: "Layout design for an individual recording item in the list, containing metadata, and play/share/delete action triggers.",
    content: `<?xml version="1.0" encoding="utf-8"?>
<com.google.android.material.card.MaterialCardView xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:layout_marginVertical="6dp"
    app:cardBackgroundColor="#FFFFFF"
    app:cardCornerRadius="8dp"
    app:cardElevation="1dp"
    app:strokeWidth="0dp">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:padding="12dp">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:orientation="horizontal"
            android:gravity="center_vertical">

            <!-- Mic and Speaker Icons indicator -->
            <ImageView
                android:layout_width="24dp"
                android:layout_height="24dp"
                android:src="@android:drawable/presence_audio_online"
                android:contentDescription="Call Audio" />

            <LinearLayout
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:layout_marginStart="12dp"
                android:orientation="vertical">

                <TextView
                    android:id="@+id/tvFileName"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:text="WhatsApp Call Recording"
                    android:textColor="#111B21"
                    android:textSize="14sp"
                    android:textStyle="bold"
                    android:ellipsize="end"
                    android:maxLines="1" />

                <TextView
                    android:id="@+id/tvDateTime"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:text="2026-06-28 14:32:05"
                    android:textColor="#667781"
                    android:textSize="12sp" />

                <TextView
                    android:id="@+id/tvFileSize"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:text="Size: 1.2 MB | 00:45"
                    android:textColor="#075E54"
                    android:textSize="11sp" />
            </LinearLayout>

        </LinearLayout>

        <!-- Divider line -->
        <View
            android:layout_width="match_parent"
            android:layout_height="1dp"
            android:background="#E9EDEF"
            android:layout_marginVertical="10dp" />

        <!-- Control Action Row -->
        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:orientation="horizontal"
            android:gravity="end">

            <!-- Play Submix/Speaker -->
            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnPlaySubmix"
                style="@style/Widget.MaterialComponents.Button.TextButton.Icon"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="Speaker"
                android:textColor="#075E54"
                android:textSize="12sp"
                app:icon="@android:drawable/ic_media_play"
                app:iconSize="16dp"
                app:iconTint="#075E54" />

            <!-- Play Mic -->
            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnPlayMic"
                style="@style/Widget.MaterialComponents.Button.TextButton.Icon"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="My Voice"
                android:textColor="#25D366"
                android:textSize="12sp"
                app:icon="@android:drawable/ic_media_play"
                app:iconSize="16dp"
                app:iconTint="#25D366" />

            <View
                android:layout_width="0dp"
                android:layout_height="0dp"
                android:layout_weight="1" />

            <!-- Share Recording -->
            <ImageButton
                android:id="@+id/btnShare"
                android:layout_width="36dp"
                android:layout_height="36dp"
                android:background="?attr/selectableItemBackgroundBorderless"
                android:src="@android:drawable/ic_menu_share"
                android:contentDescription="Share" />

            <!-- Delete Recording -->
            <ImageButton
                android:id="@+id/btnDelete"
                android:layout_width="36dp"
                android:layout_height="36dp"
                android:layout_marginStart="8dp"
                android:background="?attr/selectableItemBackgroundBorderless"
                android:src="@android:drawable/ic_menu_delete"
                android:contentDescription="Delete" />
        </LinearLayout>
    </LinearLayout>
</com.google.android.material.card.MaterialCardView>`
  },
  {
    path: "app/src/main/java/com/example/whatsapprecorder/MainActivity.kt",
    name: "MainActivity.kt",
    language: "kotlin",
    description: "Main driver activity handling screen rotation, runtime audio & storage permissions, system-level MediaProjection permission launch, binding/unbinding to the RecordingService, and populating the recyclerview recordings list.",
    content: `package com.example.whatsapprecorder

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
                    "\${applicationContext.packageName}.fileprovider",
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
                "\${applicationContext.packageName}.fileprovider",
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

    // Inner Recycler Adapter for lists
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
            
            // Format dates
            val lastModified = file.lastModified()
            val sdf = SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.getDefault())
            holder.bindingItem.tvDateTime.text = sdf.format(Date(lastModified))

            // File size display
            val kb = file.length() / 1024
            val sizeStr = if (kb > 1024) String.format("%.1f MB", kb / 1024.0) else "$kb KB"
            holder.bindingItem.tvFileSize.text = "Size: $sizeStr"

            // Connect play speaker & play mic
            // Submix recording file would end in _SUBMIX.m4a, mic in _MIC.m4a
            holder.bindingItem.btnPlaySubmix.setOnClickListener {
                if (file.name.contains("_MIC")) {
                    // Try to play corresponding submix file if it exists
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
}`
  },
  {
    path: "app/src/main/java/com/example/whatsapprecorder/RecordingService.kt",
    name: "RecordingService.kt",
    language: "kotlin",
    description: "Crucial background service managing the system notification and capturing call tracks. Utilizes AudioPlaybackCaptureConfiguration (Android 10+) linked with AudioRecord for clear device output (Speaker/WhatsApp sound) alongside a separate standard MediaRecorder capturing local user microphone input in .m4a container format.",
    content: `package com.example.whatsapprecorder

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

    // Dual record configurations
    private var micRecorder: MediaRecorder? = null
    
    // AudioPlaybackCapture for capturing WhatsApp (Speaker Call) output 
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
        
        // Start Foreground Service immediately to comply with Android foreground rules
        val notification = createNotification("Preparing Recorder...")
        startForeground(NOTIFICATION_ID, notification)

        // Initialize MediaProjection for internal audio capture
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

            // 1. Initialize Microphone MediaRecorder (Your voice)
            setupMicRecorder()
            micRecorder?.start()

            // 2. Initialize System Audio Playback Capture for speaker tracking (Other side call audio)
            setupSubmixAudioRecord()
            startSubmixCaptureThread()

            // Update Notification & broadcast status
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

        // Stop Microphone Recording
        try {
            micRecorder?.stop()
        } catch (e: Exception) {
            Log.e(TAG, "Mic record stop error", e)
        } finally {
            micRecorder?.release()
            micRecorder = null
        }

        // Stop System Submix Recording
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

        // Stop MediaProjection
        mediaProjection?.stop()
        mediaProjection = null

        broadcastState("Ready", 0)
        stopForeground(true)
        stopSelf()
    }

    private fun setupMicRecorder() {
        val storageDir = getExternalFilesDir(null)
        val micFile = File(storageDir, "REC_\${currentTimestamp}_MIC.m4a")
        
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

        // Capture voice communication and media playback (WhatsApp audio routes)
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
        submixOutputFile = File(storageDir, "REC_\${currentTimestamp}_SUBMIX.m4a")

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

            // Convert Raw PCM 16-bit to standard AAC in .m4a format using MediaMuxer or local container translation
            // In typical production, this writes a raw wav/pcm file or uses Android standard MediaCodec to transcode to AAC.
            // For extreme portability, we package raw PCM into WAV file for instant playing/sharing with normal music player.
            val wavFile = File(storageDir, "REC_\${currentTimestamp}_SUBMIX.m4a")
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
}`
  },
  {
    path: "app/src/main/res/values/colors.xml",
    name: "colors.xml",
    language: "xml",
    description: "Defines color primary palettes featuring authentic WhatsApp Green (#075E54), vibrant light green (#25D366), and professional charcoal accents.",
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="purple_200">#FFBB86FC</color>
    <color name="purple_500">#FF6200EE</color>
    <color name="purple_700">#FF3700B3</color>
    <color name="teal_200">#FF03DAC5</color>
    <color name="teal_700">#FF018786</color>
    <color name="black">#FF000000</color>
    <color name="white">#FFFFFFFF</color>

    <!-- Authentic WhatsApp Styling Colors -->
    <color name="whatsapp_teal_dark">#075E54</color>
    <color name="whatsapp_teal_light">#128C7E</color>
    <color name="whatsapp_green">#25D366</color>
    <color name="whatsapp_background">#F0F2F5</color>
    <color name="whatsapp_text_primary">#111B21</color>
    <color name="whatsapp_text_secondary">#54656F</color>
</resources>`
  },
  {
    path: "app/src/main/res/values/themes.xml",
    name: "themes.xml",
    language: "xml",
    description: "Sets the application theme properties, mapping branding colors onto elements like ActionBars and Cards.",
    content: `<resources xmlns:tools="http://schemas.android.com/tools">
    <!-- Base application theme. -->
    <style name="Theme.WhatsAppRecorder" parent="Theme.MaterialComponents.Light.NoActionBar">
        <!-- Primary brand color. -->
        <item name="colorPrimary">@color/whatsapp_teal_dark</item>
        <item name="colorPrimaryVariant">@color/whatsapp_teal_light</item>
        <item name="colorOnPrimary">@color/white</item>
        <!-- Secondary brand color. -->
        <item name="colorSecondary">@color/whatsapp_green</item>
        <item name="colorSecondaryVariant">@color/whatsapp_teal_light</item>
        <item name="colorOnSecondary">@color/black</item>
        <!-- Status bar color. -->
        <item name="android:statusBarColor">@color/whatsapp_teal_dark</item>
        <!-- Backgrounds -->
        <item name="android:windowBackground">@color/whatsapp_background</item>
    </style>
</resources>`
  },
  {
    path: "app/src/main/res/values/strings.xml",
    name: "strings.xml",
    language: "xml",
    description: "Stores static, human-readable UI texts for simplified internationalization.",
    content: `<resources>
    <field name="app_name">WhatsApp Call Recorder</field>
    <string name="app_name">WhatsApp Call Recorder</string>
</resources>`
  }
];
