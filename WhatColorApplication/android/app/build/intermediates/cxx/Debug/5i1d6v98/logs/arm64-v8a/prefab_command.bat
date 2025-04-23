@echo off
"C:\\Program Files\\Java\\jdk-17\\bin\\java" ^
  --class-path ^
  "C:\\Users\\westo\\.gradle\\caches\\modules-2\\files-2.1\\com.google.prefab\\cli\\2.1.0\\aa32fec809c44fa531f01dcfb739b5b3304d3050\\cli-2.1.0-all.jar" ^
  com.google.prefab.cli.AppKt ^
  --build-system ^
  cmake ^
  --platform ^
  android ^
  --abi ^
  arm64-v8a ^
  --os-version ^
  24 ^
  --stl ^
  c++_shared ^
  --ndk-version ^
  26 ^
  --output ^
  "C:\\Users\\westo\\AppData\\Local\\Temp\\agp-prefab-staging17768148538646794807\\staged-cli-output" ^
  "C:\\Project Folder\\React_Native_Apps\\What-Color\\WhatColorApplication\\android\\app\\build\\intermediates\\cxx\\refs\\react-native-vision-camera\\4w2b7212" ^
  "C:\\Users\\westo\\.gradle\\caches\\8.10.2\\transforms\\df3d3ac9b5d6c46a41caaac611b52c84\\transformed\\react-android-0.76.2-debug\\prefab" ^
  "C:\\Project Folder\\React_Native_Apps\\What-Color\\WhatColorApplication\\android\\app\\build\\intermediates\\cxx\\refs\\react-native-reanimated\\2m4f731z" ^
  "C:\\Users\\westo\\.gradle\\caches\\8.10.2\\transforms\\1b2f1fc23030fa67079ded77e307661f\\transformed\\hermes-android-0.76.2-debug\\prefab" ^
  "C:\\Users\\westo\\.gradle\\caches\\8.10.2\\transforms\\8d4ecb22f94b0b7ade124ac0f04ba8b4\\transformed\\fbjni-0.6.0\\prefab"
