Unicode true
Name "Soma"
OutFile "/workspace/releases/Soma-Windows-x64-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\Soma"
RequestExecutionLevel user
SetCompressor zlib
Page instfiles
UninstPage uninstConfirm
UninstPage instfiles
Section
 SetOutPath "$INSTDIR"
 File /r "win32-x64\*"
 WriteUninstaller "$INSTDIR\Uninstall.exe"
 CreateShortcut "$SMPROGRAMS\Soma.lnk" "$INSTDIR\Soma.exe"
 CreateShortcut "$DESKTOP\Soma.lnk" "$INSTDIR\Soma.exe"
SectionEnd
Section "Uninstall"
 Delete "$DESKTOP\Soma.lnk"
 Delete "$SMPROGRAMS\Soma.lnk"
 Delete "$INSTDIR\*.dll"
 Delete "$INSTDIR\*.pak"
 Delete "$INSTDIR\*.bin"
 Delete "$INSTDIR\*.dat"
 Delete "$INSTDIR\vk_swiftshader_icd.json"
 Delete "$INSTDIR\LICENSE*" 
 Delete "$INSTDIR\Soma.exe"
 Delete "$INSTDIR\Uninstall.exe"
 RMDir /r "$INSTDIR\resources\app"
 RMDir /r "$INSTDIR\locales"
 RMDir "$INSTDIR\resources"
 RMDir "$INSTDIR"
SectionEnd
