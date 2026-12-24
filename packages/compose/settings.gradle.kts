pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "nexusui-compose"

// The Compose driver layer and headless parts.
include(":nexus")
// The styled components users own, built on :nexus.
include(":nexus-ui")
