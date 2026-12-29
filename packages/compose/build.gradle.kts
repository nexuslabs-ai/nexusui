plugins {
    alias(libs.plugins.android.library)
    alias(libs.plugins.kotlin.compose)
}

group = "so.nexusui"

android {
    namespace = "so.nexusui"
    compileSdk { version = release(37) { minorApiLevel = 2 } }
    defaultConfig {
        minSdk = 23
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }
    // Emulators that Gradle creates, starts and stops by itself.
    testOptions.managedDevices.localDevices {
        for ((name, model) in listOf("phone" to "Pixel 9", "tablet" to "Pixel Tablet")) {
            create(name) {
                device = model
                apiLevel = 36
                systemImageSource = "aosp"
            }
        }
    }
}

dependencies {
    api(platform(libs.compose.bom))
    api(libs.compose.foundation)

    androidTestImplementation(platform(libs.compose.bom))
    androidTestImplementation(libs.compose.ui.test.junit4)
    androidTestImplementation(libs.compose.ui.test.manifest)
}
