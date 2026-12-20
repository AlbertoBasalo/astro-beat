!macro NSIS_HOOK_POSTINSTALL
  CreateDirectory "$INSTDIR\midi"
  IfFileExists "$INSTDIR\midi\canon-3.astro-beat.mid" +2 0
  CopyFiles /SILENT "$INSTDIR\samples\canon-3.astro-beat.mid" "$INSTDIR\midi"
!macroend
