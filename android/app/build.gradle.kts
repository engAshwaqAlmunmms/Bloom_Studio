plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val gameFiles = layout.buildDirectory.dir("game")

// The game lives at the top of the repository and is shared with the iPhone app.
val copyGame by tasks.registering(Sync::class) {
    from(rootDir.parentFile) {
        include("index.html", "css/**", "js/**", "assets/fonts/**", "assets/icons/**")
    }
    into(gameFiles)
}

android {
    namespace = "com.engashwaqalmunmms.bloomstudio"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.engashwaqalmunmms.bloomstudio"
        minSdk = 29
        targetSdk = 35
        versionCode = 1
        versionName = "1.0"
    }
    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"))
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
    sourceSets["main"].assets.srcDir(gameFiles)
}

tasks.named("preBuild") { dependsOn(copyGame) }

dependencies {
    implementation("androidx.activity:activity-ktx:1.9.3")
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.webkit:webkit:1.12.1")
}
