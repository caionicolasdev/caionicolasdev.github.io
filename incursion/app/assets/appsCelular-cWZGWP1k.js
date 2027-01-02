import{fR as A}from"./iniciarApp-Cc3UkxAB.js";const B=[{id:"botao",nome:"Primeira tela",desc:"Um texto e um botão. Bom para aprender."},{id:"lista",nome:"Lista",desc:"Anota, marca e apaga itens. Fica guardado no celular."},{id:"abas",nome:"Várias telas",desc:"Três guias embaixo, com tema escuro nos ajustes."}],S={botao:`import SwiftUI

struct ContentView: View {
    @State private var toques = 0

    var body: some View {
        VStack(spacing: 16) {
            Image(systemName: "hand.tap")
                .imageScale(.large)
                .foregroundStyle(.tint)
            Text("Olá! Você tocou \\(toques) vezes.")
            Button("Tocar") {
                toques += 1
            }
            .buttonStyle(.borderedProminent)
        }
        .padding()
    }
}
`,lista:`import SwiftUI

struct Item: Identifiable, Codable {
    var id = UUID()
    var texto: String
    var feito = false
}

struct ContentView: View {
    // fica guardado no aparelho, mesmo fechando o app
    @AppStorage("itens") private var guardado = Data()
    @State private var itens: [Item] = []
    @State private var novo = ""

    var body: some View {
        NavigationStack {
            List {
                HStack {
                    TextField("O que falta fazer?", text: $novo)
                        .onSubmit(adicionar)
                    Button("Adicionar", action: adicionar)
                        .disabled(novo.isEmpty)
                }
                ForEach($itens) { $item in
                    Toggle(item.texto, isOn: $item.feito)
                }
                .onDelete { itens.remove(atOffsets: $0) }
            }
            .navigationTitle("Minha lista")
        }
        .onAppear {
            itens = (try? JSONDecoder().decode([Item].self, from: guardado)) ?? []
        }
        .onChange(of: itens.map { "\\($0.id)\\($0.feito)" }) {
            guardado = (try? JSONEncoder().encode(itens)) ?? Data()
        }
    }

    private func adicionar() {
        let texto = novo.trimmingCharacters(in: .whitespaces)
        guard !texto.isEmpty else { return }
        itens.append(Item(texto: texto))
        novo = ""
    }
}
`,abas:`import SwiftUI

struct ContentView: View {
    @AppStorage("escuro") private var escuro = false

    var body: some View {
        TabView {
            Inicio()
                .tabItem { Label("Início", systemImage: "house") }
            Buscar()
                .tabItem { Label("Buscar", systemImage: "magnifyingglass") }
            Ajustes(escuro: $escuro)
                .tabItem { Label("Ajustes", systemImage: "gearshape") }
        }
        .preferredColorScheme(escuro ? .dark : .light)
    }
}

struct Inicio: View {
    var body: some View {
        NavigationStack {
            List(1..<6) { numero in
                NavigationLink("Item \\(numero)") {
                    Text("Você abriu o item \\(numero).")
                        .navigationTitle("Item \\(numero)")
                }
            }
            .navigationTitle("Início")
        }
    }
}

struct Buscar: View {
    @State private var texto = ""
    private let frutas = ["Abacaxi", "Banana", "Caju", "Goiaba", "Manga", "Uva"]

    private var achadas: [String] {
        texto.isEmpty ? frutas : frutas.filter { $0.localizedStandardContains(texto) }
    }

    var body: some View {
        NavigationStack {
            List(achadas, id: \\.self) { Text($0) }
                .navigationTitle("Buscar")
                .searchable(text: $texto, prompt: "Procurar fruta")
        }
    }
}

struct Ajustes: View {
    @Binding var escuro: Bool

    var body: some View {
        NavigationStack {
            Form {
                Toggle("Tema escuro", isOn: $escuro)
            }
            .navigationTitle("Ajustes")
        }
    }
}
`},l=e=>e.trim().split(/\s+/).sort().map(o=>`import ${o}`).join(`
`),g={botao:{importa:l(`android.os.Bundle androidx.activity.ComponentActivity androidx.activity.compose.setContent androidx.activity.enableEdgeToEdge
      androidx.compose.foundation.layout.Arrangement androidx.compose.foundation.layout.Column androidx.compose.foundation.layout.fillMaxSize
      androidx.compose.material3.Button androidx.compose.material3.MaterialTheme androidx.compose.material3.Surface androidx.compose.material3.Text
      androidx.compose.runtime.Composable androidx.compose.runtime.getValue androidx.compose.runtime.mutableIntStateOf androidx.compose.runtime.saveable.rememberSaveable androidx.compose.runtime.setValue
      androidx.compose.ui.Alignment androidx.compose.ui.Modifier androidx.compose.ui.unit.dp`),corpo:`class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MaterialTheme {
                Surface(Modifier.fillMaxSize()) { Tela() }
            }
        }
    }
}

@Composable
fun Tela() {
    var toques by rememberSaveable { mutableIntStateOf(0) }
    Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(16.dp, Alignment.CenterVertically),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text("Olá! Você tocou $toques vezes.")
        Button(onClick = { toques++ }) { Text("Tocar") }
    }
}
`},lista:{importa:l(`android.content.Context android.os.Bundle androidx.activity.ComponentActivity androidx.activity.compose.setContent androidx.activity.enableEdgeToEdge
      androidx.compose.foundation.layout.Arrangement androidx.compose.foundation.layout.Column androidx.compose.foundation.layout.Row androidx.compose.foundation.layout.fillMaxSize androidx.compose.foundation.layout.padding androidx.compose.foundation.layout.safeDrawingPadding
      androidx.compose.foundation.lazy.LazyColumn androidx.compose.foundation.lazy.itemsIndexed
      androidx.compose.material3.Button androidx.compose.material3.Checkbox androidx.compose.material3.MaterialTheme androidx.compose.material3.OutlinedTextField androidx.compose.material3.Surface androidx.compose.material3.Text androidx.compose.material3.TextButton
      androidx.compose.runtime.Composable androidx.compose.runtime.getValue androidx.compose.runtime.mutableStateOf androidx.compose.runtime.remember androidx.compose.runtime.saveable.rememberSaveable androidx.compose.runtime.setValue
      androidx.compose.ui.Alignment androidx.compose.ui.Modifier androidx.compose.ui.platform.LocalContext androidx.compose.ui.unit.dp
      org.json.JSONArray org.json.JSONObject`),corpo:`data class Item(val texto: String, val feito: Boolean = false)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MaterialTheme {
                Surface(Modifier.fillMaxSize()) { Lista() }
            }
        }
    }
}

// fica guardado no aparelho, mesmo fechando o app
fun ler(contexto: Context): List<Item> {
    val texto = contexto.getSharedPreferences("lista", Context.MODE_PRIVATE).getString("itens", "[]")
    val lista = JSONArray(texto)
    return List(lista.length()) {
        val item = lista.getJSONObject(it)
        Item(item.getString("texto"), item.getBoolean("feito"))
    }
}

fun guardar(contexto: Context, itens: List<Item>) {
    val lista = JSONArray()
    itens.forEach { lista.put(JSONObject().put("texto", it.texto).put("feito", it.feito)) }
    contexto.getSharedPreferences("lista", Context.MODE_PRIVATE)
        .edit().putString("itens", lista.toString()).apply()
}

@Composable
fun Lista() {
    val contexto = LocalContext.current
    var itens by remember { mutableStateOf(ler(contexto)) }
    var novo by rememberSaveable { mutableStateOf("") }

    fun mudar(lista: List<Item>) {
        itens = lista
        guardar(contexto, lista)
    }

    Column(
        modifier = Modifier.fillMaxSize().safeDrawingPadding().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Text("Minha lista", style = MaterialTheme.typography.headlineMedium)
        Row(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            OutlinedTextField(
                value = novo,
                onValueChange = { novo = it },
                modifier = Modifier.weight(1f),
                placeholder = { Text("O que falta fazer?") },
                singleLine = true,
            )
            Button(
                enabled = novo.isNotBlank(),
                onClick = {
                    mudar(itens + Item(novo.trim()))
                    novo = ""
                },
            ) { Text("Adicionar") }
        }
        LazyColumn(Modifier.weight(1f)) {
            itemsIndexed(itens) { posicao, item ->
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Checkbox(
                        checked = item.feito,
                        onCheckedChange = { feito ->
                            mudar(itens.mapIndexed { i, x -> if (i == posicao) x.copy(feito = feito) else x })
                        },
                    )
                    Text(item.texto, Modifier.weight(1f))
                    TextButton(onClick = { mudar(itens.filterIndexed { i, _ -> i != posicao }) }) { Text("Apagar") }
                }
            }
        }
    }
}
`},abas:{importa:l(`android.content.Context android.os.Bundle androidx.activity.ComponentActivity androidx.activity.compose.setContent androidx.activity.enableEdgeToEdge
      androidx.compose.foundation.layout.Arrangement androidx.compose.foundation.layout.Column androidx.compose.foundation.layout.Row androidx.compose.foundation.layout.fillMaxSize androidx.compose.foundation.layout.fillMaxWidth androidx.compose.foundation.layout.padding
      androidx.compose.foundation.lazy.LazyColumn androidx.compose.foundation.lazy.items
      androidx.compose.material3.ListItem androidx.compose.material3.MaterialTheme androidx.compose.material3.NavigationBar androidx.compose.material3.NavigationBarItem androidx.compose.material3.OutlinedTextField androidx.compose.material3.Scaffold androidx.compose.material3.Switch androidx.compose.material3.Text androidx.compose.material3.darkColorScheme androidx.compose.material3.lightColorScheme
      androidx.compose.runtime.Composable androidx.compose.runtime.getValue androidx.compose.runtime.mutableIntStateOf androidx.compose.runtime.mutableStateOf androidx.compose.runtime.remember androidx.compose.runtime.saveable.rememberSaveable androidx.compose.runtime.setValue
      androidx.compose.ui.Alignment androidx.compose.ui.Modifier androidx.compose.ui.platform.LocalContext androidx.compose.ui.unit.dp`),corpo:`class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent { App() }
    }
}

@Composable
fun App() {
    val guardado = LocalContext.current.getSharedPreferences("ajustes", Context.MODE_PRIVATE)
    var escuro by remember { mutableStateOf(guardado.getBoolean("escuro", false)) }
    var tela by rememberSaveable { mutableIntStateOf(0) }
    val telas = listOf("🏠" to "Início", "🔎" to "Buscar", "⚙️" to "Ajustes")

    MaterialTheme(colorScheme = if (escuro) darkColorScheme() else lightColorScheme()) {
        Scaffold(
            bottomBar = {
                NavigationBar {
                    telas.forEachIndexed { i, (icone, nome) ->
                        NavigationBarItem(
                            selected = tela == i,
                            onClick = { tela = i },
                            icon = { Text(icone) },
                            label = { Text(nome) },
                        )
                    }
                }
            },
        ) { espaco ->
            Column(
                modifier = Modifier.fillMaxSize().padding(espaco).padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Text(telas[tela].second, style = MaterialTheme.typography.headlineMedium)
                when (tela) {
                    0 -> Inicio()
                    1 -> Buscar()
                    else -> Ajustes(escuro) {
                        escuro = it
                        guardado.edit().putBoolean("escuro", it).apply()
                    }
                }
            }
        }
    }
}

@Composable
fun Inicio() {
    Text("Escreva aqui o que a primeira tela mostra.")
}

@Composable
fun Buscar() {
    var texto by rememberSaveable { mutableStateOf("") }
    val frutas = listOf("Abacaxi", "Banana", "Caju", "Goiaba", "Manga", "Uva")
    OutlinedTextField(
        value = texto,
        onValueChange = { texto = it },
        modifier = Modifier.fillMaxWidth(),
        placeholder = { Text("Procurar fruta") },
        singleLine = true,
    )
    LazyColumn {
        items(frutas.filter { it.contains(texto.trim(), ignoreCase = true) }) { fruta ->
            ListItem { Text(fruta) }
        }
    }
}

@Composable
fun Ajustes(escuro: Boolean, aoMudar: (Boolean) -> Unit) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Text("Tema escuro", Modifier.weight(1f))
        Switch(checked = escuro, onCheckedChange = aoMudar)
    }
}
`}},x=(e,o,a)=>e==="ios"?S[o]:`package ${a}

${g[o].importa}

${g[o].corpo}`,m=[{id:"ios",nome:"xtool",alvo:"iPhone e iPad",desc:"Apps em Swift, montados no Windows, Linux ou Mac.",cor:"#5b8def",site:"https://xtool.sh",codigo:"Swift e SwiftUI",precisa:["Um computador com Windows, Linux ou Mac","Um iPhone ou iPad e o cabo","Uma conta Apple. A grátis serve para testar no seu aparelho; publicar na App Store pede a conta paga de desenvolvedor"]},{id:"android",nome:"Android",alvo:"celulares e tablets Android",desc:"Apps em Kotlin, com as ferramentas do Google, sem Android Studio.",cor:"#3ddc84",site:"https://developer.android.com/tools/agents/android-cli",codigo:"Kotlin e Jetpack Compose",precisa:["Um computador com Windows, Linux ou Mac","Um celular Android e o cabo, ou só o computador para gerar o APK","Nenhuma conta para testar. Publicar na Play Store pede a conta de desenvolvedor do Google"]}],w=m.filter(e=>e.id!=="ios"||A.appsIphone),r=e=>m.find(o=>o.id===e),c="app/build/outputs/apk/debug/app-debug.apk";function y(e,o){if(e==="android"){const n={id:"montar",titulo:"Montar e instalar",texto:`Descompacte o projeto, abra o terminal na pasta dele e rode o comando. Com o celular no cabo, o app já abre instalado. Sem celular, o APK fica em ${c}.`,cmd:o==="windows"?".\\montar.bat":"bash montar.sh"};return[o==="windows"?{id:"java",titulo:"Instalar o Java",texto:"No Terminal do Windows:",cmd:"winget install --id EclipseAdoptium.Temurin.21.JDK"}:o==="mac"?{id:"java",titulo:"Instalar o Java",texto:"Com o Homebrew:",cmd:"brew install --cask temurin@21"}:{id:"java",titulo:"Instalar o Java",texto:"No Ubuntu ou Debian:",cmd:"sudo apt-get install openjdk-21-jdk"},{id:"cli",titulo:"Instalar o Android CLI",texto:"É o programa oficial do Google para criar apps pelo terminal.",cmd:o==="windows"?"winget install --id Google.AndroidCLI":o==="mac"?"brew tap android/tap && brew install android-cli":"curl -fsSL https://dl.google.com/android/cli/latest/linux_x86_64/install.sh | bash",link:{nome:"Página do Google",url:"https://developer.android.com/tools/agents/android-cli/download"}},{id:"pecas",titulo:"Baixar as peças do Android",texto:"Feche e abra o terminal antes, para ele achar o programa novo.",cmd:"android sdk install platforms/android-37.2 build-tools/36.0.0 platform-tools"},{id:"celular",titulo:"Preparar o celular",texto:"Em Configurações > Sobre o telefone, toque 7 vezes em Número da versão. Depois ligue Depuração USB nas Opções do desenvolvedor, conecte o cabo e aceite o aviso no celular."},n]}const a={id:"setup",titulo:"Entrar com a conta Apple",texto:o==="mac"?"Escolha 1 para usar uma conta Apple comum ou 0 para a conta paga.":"Escolha 1 para usar uma conta Apple comum ou 0 para a conta paga. Depois ele pede o caminho do Xcode.xip que você baixou. A opção 1 usa um acesso que a Apple não documenta, e o xtool sugere uma conta Apple separada para isso.",cmd:"xtool setup"},i={id:"montar",titulo:"Montar e instalar",texto:"Descompacte o projeto, abra o terminal na pasta dele e rode o comando. Na primeira vez, o iPhone pede para confiar no computador, ligar o Modo de Desenvolvedor e confiar na sua conta em Ajustes > Geral > VPN e Gerenciamento de Dispositivo. Se parar num desses avisos, aceite e rode de novo.",cmd:"xtool dev"};return o==="mac"?[{id:"xcode",titulo:"Instalar o Xcode",texto:"Abra uma vez depois de instalar, para ele terminar a configuração.",link:{nome:"Xcode na App Store",url:"https://developer.apple.com/xcode/"}},{id:"xtool",titulo:"Instalar o xtool",texto:"Com o Homebrew:",cmd:"brew install xtool-org/tap/xtool"},a,i]:[...o==="windows"?[{id:"wsl",titulo:"Ligar o Linux do Windows (WSL)",texto:"Abra o Terminal como administrador, rode o comando e reinicie o PC. Os próximos passos são dentro do Ubuntu que ele instala.",cmd:"wsl --install"}]:[],{id:"swift",titulo:"Instalar o Swift 6.4",texto:"Siga a página oficial e confira com o comando.",cmd:"swift --version",link:{nome:"Baixar o Swift",url:"https://www.swift.org/install/linux/"}},{id:"usb",titulo:"Instalar a ligação com o iPhone",texto:"No Ubuntu ou Debian:",cmd:"sudo apt-get install usbmuxd libimobiledevice-utils"},{id:"xip",titulo:"Baixar o Xcode 27.1",texto:"É um arquivo .xip grande, no site da Apple, com a sua conta. Não precisa abrir: o xtool tira dele só o que usa.",link:{nome:"Baixar na Apple",url:"https://developer.apple.com/download/all/?q=Xcode"}},{id:"xtool",titulo:"Instalar o xtool",texto:"Baixa a versão mais nova e põe no lugar:",cmd:'curl -fL "https://github.com/xtool-org/xtool/releases/latest/download/xtool-$(uname -m).AppImage" -o xtool && chmod +x xtool && sudo mv xtool /usr/local/bin/'},a,...o==="windows"?[{id:"cabo",titulo:"Passar o iPhone para o WSL",texto:"O Windows precisa do usbipd para emprestar a porta USB ao Linux. A página da Microsoft mostra como achar o número do iPhone e ligar.",cmd:"winget install usbipd",link:{nome:"Passo a passo da Microsoft",url:"https://learn.microsoft.com/windows/wsl/connect-usb"}}]:[],i]}const C=(e=navigator.userAgent)=>/Mac OS X|Macintosh|iPhone|iPad/.test(e)?"mac":/Linux/.test(e)&&!/Android/.test(e)?"linux":"windows";function f(e){const o=a=>e?.arquivos.some(i=>i.nome===a);return o("xtool.yml")&&o("Package.swift")?"ios":o("settings.gradle.kts")&&o("app/build.gradle.kts")?"android":null}const I=e=>e.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^A-Za-z0-9]+/g," ").trim(),p=e=>{const o=I(e).split(" ").map(a=>a.charAt(0).toUpperCase()+a.slice(1)).join("");return o?/^\d/.test(o)?"App"+o:o:"MeuApp"},M=e=>"com.example."+p(e).toLowerCase(),T=new Set("abstract as assert boolean break byte case catch char class const continue default do double else enum extends false final finally float for fun goto if implements import in instanceof int interface is long native new null object package private protected public return short static strictfp super switch synchronized this throw throws transient true try typealias typeof val var void volatile when while".split(" ")),v=e=>e.length<=100&&/^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*)+$/.test(e)&&!e.split(".").some(o=>T.has(o)),b=e=>e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),O=e=>b(e.replace(/\\/g,"\\\\").replace(/'/g,"\\'").replace(/"/g,'\\"')).replace(/^([@?])/,"\\$1"),D=e=>e.replace(/[\u0000-\u001f\u007f]+/g," ").trim();function k(e,o,a,i="botao"){const n=D(o)||"Meu app",t=p(n);if(!v(a))throw new Error("O identificador precisa ser como com.suaempresa.app, só com letras minúsculas, números e pontos.");const s=(u,h)=>`# ${n}

App para ${r(e).alvo}, em ${r(e).codigo}.

- Comece por \`${h}\`: é a tela do app.
- Para montar e instalar, com as ferramentas já no computador:

\`\`\`
${u}
\`\`\`

Os passos para instalar as ferramentas estão no Incursion, em Programação > Apps > ${r(e).nome}.
`;if(e==="ios")return[{nome:"README.md",conteudo:s("xtool dev",`Sources/${t}/ContentView.swift`)},{nome:`Sources/${t}/ContentView.swift`,conteudo:x(e,i,a)},{nome:`Sources/${t}/${t}App.swift`,conteudo:`import SwiftUI

@main
struct ${t}App: App {
    var body: some Scene {
        WindowGroup {
            ContentView()
        }
    }
}
`},{nome:"Package.swift",conteudo:`// swift-tools-version: 6.0

import PackageDescription

let package = Package(
    name: "${t}",
    platforms: [
        .iOS(.v17),
        .macOS(.v14),
    ],
    products: [
        // o xtool espera uma biblioteca só, que é o app
        .library(
            name: "${t}",
            targets: ["${t}"]
        ),
    ],
    targets: [
        .target(
            name: "${t}"
        ),
    ]
)
`},{nome:"xtool.yml",conteudo:`version: 1
bundleID: ${a}
infoPath: Info.plist
`},{nome:"Info.plist",conteudo:`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleDisplayName</key>
    <string>${b(n)}</string>
</dict>
</plist>
`},{nome:".gitignore",conteudo:`.DS_Store
/.build
/Packages
xcuserdata/
DerivedData/
.netrc
/xtool
`}];const d=`app/src/main/java/${a.replace(/\./g,"/")}`;return[{nome:"README.md",conteudo:s(`.\\montar.bat      (Windows)
bash montar.sh    (Mac e Linux)`,`${d}/MainActivity.kt`)},{nome:`${d}/MainActivity.kt`,conteudo:x(e,i,a)},{nome:"app/src/main/AndroidManifest.xml",conteudo:`<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@android:style/Theme.Material.Light.NoActionBar">
        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`},{nome:"app/src/main/res/values/strings.xml",conteudo:`<resources>
    <string name="app_name">${O(n)}</string>
</resources>
`},{nome:"app/build.gradle.kts",conteudo:`plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "${a}"
    compileSdk {
        version = release(37) { minorApiLevel = 2 }
    }

    defaultConfig {
        applicationId = "${a}"
        minSdk = 24
        targetSdk = 37
        versionCode = 1
        versionName = "1.0"
    }
    buildFeatures { compose = true }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2026.12.00"))
    implementation("androidx.activity:activity-compose:1.13.1")
    implementation("androidx.compose.material3:material3")
}
`},{nome:"build.gradle.kts",conteudo:`buildscript {
    dependencies {
        classpath("org.jetbrains.kotlin:kotlin-gradle-plugin:2.5.0")
    }
}

plugins {
    id("com.android.application") version "9.5.3" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.5.0" apply false
}
`},{nome:"settings.gradle.kts",conteudo:`pluginManagement {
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

rootProject.name = "${t}"
include(":app")
`},{nome:"gradle.properties",conteudo:`org.gradle.jvmargs=-Xmx2g -Dfile.encoding=UTF-8
android.useAndroidX=true
`},{nome:"gradle/wrapper/gradle-wrapper.properties",conteudo:`distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-9.9.4-bin.zip
networkTimeout=10000
validateDistributionUrl=true
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
`},{nome:"montar.bat",conteudo:`@echo off\r
rem Monta o APK e, com um celular no cabo, instala.\r
cd /d "%~dp0"\r
if not defined ANDROID_HOME for /f "delims=" %%i in ('android info sdk') do set "ANDROID_HOME=%%i"\r
call gradlew.bat assembleDebug || exit /b 1\r
echo APK pronto: ${c.replace(/\//g,"\\")}\r
"%ANDROID_HOME%\\platform-tools\\adb.exe" get-state >nul 2>&1\r
if errorlevel 1 (\r
  echo Nenhum celular conectado. Ligue o cabo e rode de novo para instalar.\r
  exit /b 0\r
)\r
call gradlew.bat installDebug || exit /b 1\r
"%ANDROID_HOME%\\platform-tools\\adb.exe" shell am start -n ${a}/.MainActivity\r
`},{nome:"montar.sh",conteudo:`#!/usr/bin/env bash
# Monta o APK e, com um celular no cabo, instala.
set -e
cd "$(dirname "$0")"
export ANDROID_HOME="\${ANDROID_HOME:-$(android info sdk)}"
bash gradlew assembleDebug
echo "APK pronto: ${c}"
if "$ANDROID_HOME/platform-tools/adb" get-state >/dev/null 2>&1; then
  bash gradlew installDebug
  "$ANDROID_HOME/platform-tools/adb" shell am start -n ${a}/.MainActivity
else
  echo "Nenhum celular conectado. Ligue o cabo e rode de novo para instalar."
fi
`},{nome:".gitignore",conteudo:`.gradle/
build/
local.properties
.idea/
*.iml
`}]}async function E(e){if(f(e)!=="android")return{};const o=[["gradlew","gradlew.txt"],["gradlew.bat","gradlew.bat.txt"],["gradle/wrapper/gradle-wrapper.jar","gradle-wrapper.bin"]].filter(([i])=>!e.arquivos.some(n=>n.nome===i)),a=new URL("./android/",location.href.split("#")[0].split("?")[0]);return Object.fromEntries(await Promise.all(o.map(async([i,n])=>{const t=await fetch(new URL(n,a));if(!t.ok)throw new Error("Não consegui juntar as peças do Gradle. Confira a internet e tente de novo.");return[i,new Uint8Array(await t.arrayBuffer())]})))}const $=Object.freeze(Object.defineProperty({__proto__:null,KITS:m,KITS_NO_AR:w,arquivosDoApp:k,celularDe:f,idSugerido:M,idVale:v,kit:r,meuSistema:C,nomeModulo:p,passos:y,pecasDoZip:E},Symbol.toStringTag,{value:"Module"}));export{w as K,B as M,v as a,k as b,f as c,$ as d,M as i,r as k,C as m,y as p};
