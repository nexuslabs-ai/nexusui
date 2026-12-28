plugins {
    alias(libs.plugins.android.library)
    alias(libs.plugins.kotlin.compose)
}

group = "so.nexusui"

android {
    namespace = "so.nexusui"
    compileSdk { version = release(37) { minorApiLevel = 2 } }
    defaultConfig { minSdk = 23 }
}

dependencies {
    api(platform(libs.compose.bom))
    api(libs.compose.foundation)
}
