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
    versionCatalogs {
        create("libs") { from(files("../compose/gradle/libs.versions.toml")) }
    }
}

// The styled components users own, built on so.nexusui:nexus.
rootProject.name = "nexus-ui"

includeBuild("../compose")
