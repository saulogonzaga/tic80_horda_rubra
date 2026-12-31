# Abre o aplicativo num aparelho ligado ao adb, joga alguns segundos e tira fotos.
P=br.com.gonzagabrothers.hordarubra
mkdir -p fotos
adb install -r $(find . -name '*.apk' | head -1)
adb logcat -c
adb shell am start -W -n $P/.MainActivity
foto() { adb exec-out screencap -p > fotos/$1.png; }
sleep 25; foto 1-inicio
adb shell input tap 540 1500; sleep 3; foto 2-historia
adb shell input tap 540 1500; sleep 8; foto 3-jogo
adb shell input swipe 540 1900 900 1900 600; sleep 1; foto 4-arrasto
adb shell input keyevent BACK; sleep 2; foto 5-voltar
adb logcat -d | grep -iE "chromium|AndroidRuntime|$P" | tail -60 > fotos/registro.txt
adb shell pidof $P
