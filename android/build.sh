#!/bin/bash
# Compila la APK. La firma NO está en el repositorio: se pasa por variables de entorno.
#   CLAVES=/ruta/a/la/carpeta ./android/build.sh    (dentro: amigo.jks y amigo.clave)
set -e; cd "$(dirname "$0")"; : "${CLAVES:?Falta CLAVES: la carpeta con amigo.jks y amigo.clave}"
J=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}; V=$(grep -o 'versionName="[^"]*' AndroidManifest.xml | cut -d'"' -f2)
export LC_ALL=C.UTF-8 JAVA_TOOL_OPTIONS=-Dfile.encoding=UTF-8; O=$(mktemp -d); trap 'rm -rf $O' EXIT; mkdir -p $O/c $O/g ../dist
aapt package -f -m -J $O/g -M AndroidManifest.xml -S res -I $J
javac -nowarn -source 8 -target 8 -bootclasspath $J -d $O/c $(find $O/g src -name '*.java') 2>&1 | grep -v -i -E 'warning|picked|note:' || true
dalvik-exchange --dex --min-sdk-version=24 --output=$O/classes.dex $O/c 2>&1 | grep -v Picked || true
aapt package -f -M AndroidManifest.xml -S res -A ../app -I $J -0 arsc -F $O/a.apk
(cd $O && aapt add a.apk classes.dex >/dev/null); zipalign -f -p 4 $O/a.apk $O/b.apk; A=../dist/Amigo_invisible_$V.apk
apksigner sign --ks "$CLAVES/amigo.jks" --ks-pass "file:$CLAVES/amigo.clave" --v4-signing-enabled false --out $A $O/b.apk 2>&1 | grep -v Picked || true
rm -f $A.idsig; apksigner verify $A >/dev/null 2>&1 && zipalign -c -p 4 $A && echo "OK $A"
