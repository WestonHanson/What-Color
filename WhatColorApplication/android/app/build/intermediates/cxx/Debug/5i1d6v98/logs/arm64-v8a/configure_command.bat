@echo off
"C:\\Users\\westo\\AppData\\Local\\Android\\Sdk\\cmake\\3.22.1\\bin\\cmake.exe" ^
  "-HC:\\Project Folder\\React_Native_Apps\\What-Color\\WhatColorApplication\\node_modules\\react-native\\ReactAndroid\\cmake-utils\\default-app-setup" ^
  "-DCMAKE_SYSTEM_NAME=Android" ^
  "-DCMAKE_EXPORT_COMPILE_COMMANDS=ON" ^
  "-DCMAKE_SYSTEM_VERSION=24" ^
  "-DANDROID_PLATFORM=android-24" ^
  "-DANDROID_ABI=arm64-v8a" ^
  "-DCMAKE_ANDROID_ARCH_ABI=arm64-v8a" ^
  "-DANDROID_NDK=C:\\Users\\westo\\AppData\\Local\\Android\\Sdk\\ndk\\26.1.10909125" ^
  "-DCMAKE_ANDROID_NDK=C:\\Users\\westo\\AppData\\Local\\Android\\Sdk\\ndk\\26.1.10909125" ^
  "-DCMAKE_TOOLCHAIN_FILE=C:\\Users\\westo\\AppData\\Local\\Android\\Sdk\\ndk\\26.1.10909125\\build\\cmake\\android.toolchain.cmake" ^
  "-DCMAKE_MAKE_PROGRAM=C:\\Users\\westo\\AppData\\Local\\Android\\Sdk\\cmake\\3.22.1\\bin\\ninja.exe" ^
  "-DCMAKE_LIBRARY_OUTPUT_DIRECTORY=C:\\Project Folder\\React_Native_Apps\\What-Color\\WhatColorApplication\\android\\app\\build\\intermediates\\cxx\\Debug\\5i1d6v98\\obj\\arm64-v8a" ^
  "-DCMAKE_RUNTIME_OUTPUT_DIRECTORY=C:\\Project Folder\\React_Native_Apps\\What-Color\\WhatColorApplication\\android\\app\\build\\intermediates\\cxx\\Debug\\5i1d6v98\\obj\\arm64-v8a" ^
  "-DCMAKE_BUILD_TYPE=Debug" ^
  "-DCMAKE_FIND_ROOT_PATH=C:\\Project Folder\\React_Native_Apps\\What-Color\\WhatColorApplication\\android\\app\\.cxx\\Debug\\5i1d6v98\\prefab\\arm64-v8a\\prefab" ^
  "-BC:\\Project Folder\\React_Native_Apps\\What-Color\\WhatColorApplication\\android\\app\\.cxx\\Debug\\5i1d6v98\\arm64-v8a" ^
  -GNinja ^
  "-DPROJECT_BUILD_DIR=C:\\Project Folder\\React_Native_Apps\\What-Color\\WhatColorApplication\\android\\app\\build" ^
  "-DREACT_ANDROID_DIR=C:\\Project Folder\\React_Native_Apps\\What-Color\\WhatColorApplication\\node_modules\\react-native\\ReactAndroid" ^
  "-DANDROID_STL=c++_shared" ^
  "-DANDROID_USE_LEGACY_TOOLCHAIN_FILE=ON"
