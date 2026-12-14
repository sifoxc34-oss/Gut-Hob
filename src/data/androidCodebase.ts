export interface AndroidFileSpec {
  id: string;
  fileName: string;
  relativePath: string;
  layer: 'gradle' | 'manifest' | 'data' | 'domain' | 'overlay' | 'ui';
  summary: string;
  code: string;
}

export interface MvpStage {
  stage: number;
  title: string;
  subtitle: string;
  deliverables: string[];
  verificationNote: string;
}

export const MVP_ROADMAP: MvpStage[] = [
  {
    stage: 1,
    title: 'المرحلة 01 — النواة المحلية وقاعدة Room (MVP)',
    subtitle: 'فتح التطبيق مباشرة دون شاشة دخول وبناء التخزين المحلي 100%',
    deliverables: [
      'إعداد Gradle بدون أي تبعيات Firebase أو Google Play Auth أو خوادم.',
      'بناء الجداول المحلية في Room: المهام (TaskEntity)، الملاحظات (NoteEntity)، وتفضيلات التشيبي.',
      'تجهيز MainActivity لتفتح مباشرة على شاشة اليوم (Zero Login Flow).',
    ],
    verificationNote: 'تشغيل التطبيق في وضع الطيران الكامل والتأكد من بقاء المهام والملاحظات بعد إعادة التشغيل.',
  },
  {
    stage: 2,
    title: 'المرحلة 02 — المنظم المرن والمفكرة السريعة والنسخ الاحتياطي',
    subtitle: 'الفترات الزمنية المرنة وبطاقات المراجعة والنسخ اليدوي JSON',
    deliverables: [
      'توزيع المهام على 3 فترات مرنة (صباح، بعد الظهر، مساء) مع ترحيل تلقائي عند تأخر الانشغالات.',
      'بطاقات تعلّم ومراجعة سريعة، ووضع تركيز وهدوء لمهمة واحدة في كل مرة.',
      'تصدير واستيراد ملف JSON محلي عبر Storage Access Framework.',
    ],
    verificationNote: 'تصدير ملف daymate_backup.json وحذف بيانات التطبيق ثم استعادتها محلياً بنجاح.',
  },
  {
    stage: 3,
    title: 'المرحلة 03 — خدمة الشخصية التشيبي العائمة (WindowManager)',
    subtitle: 'صلاحية SYSTEM_ALERT_WINDOW والتموضع والحركات الكيوت فوق التطبيقات',
    deliverables: [
      'طلب صلاحية الظهور فوق التطبيقات الأخرى عبر Settings.ACTION_MANAGE_OVERLAY_PERMISSION.',
      'تشغيل Foreground Service تدير نافذة TYPE_APPLICATION_OVERLAY قابلة للسحب والتصغير والإخفاء.',
      'بناء فقاعة حوار كرتونية تحتوي على 3 أزرار سريعة: إنجاز المهمة، ملاحظة أخرى، إغلاق.',
    ],
    verificationNote: 'تصغير التطبيق وفتح متصفح أو تطبيق قراءة مع بقاء الشخصية قابلة للسحب والالتصاق بالحافة.',
  },
  {
    stage: 4,
    title: 'المرحلة 04 — الأبعاد الحقيقية 3D والتحوّلات والحركة الفضائية (Yaw / Pitch / Roll)',
    subtitle: 'لوفي Gear 5، يوجي ↔ سوكونا، اندماج أستا × ليبي مع دوران ثلاثي الأبعاد أثناء التنقل',
    deliverables: [
      'إصلاح ظهور الأجسام الكاملة بدون خلفية عبر ضبط Camera Distance ونقطة الارتكاز (Pivot) وطبقة Z-Index.',
      'تفعيل التحوّلات والاندماجات: لوفي ↔ Gear 5، إيتادوري يوجي ↔ سوكونا عند التأجيل، وأستا ↔ اندماج ليبي الشيطاني.',
      'تطبيق حركة 3D حقيقية (Yaw / Pitch / Roll / Z-Depth) أثناء السحب والتجوال وتذكير المهام والملاحظات.',
    ],
    verificationNote: 'تفعيل التحوّل من الفقاعة أو تأجيل مهمة مع يوجي ليتحوّل إلى سوكونا مع دوران 3D أثناء السحب والتنقل.',
  },
  {
    stage: 5,
    title: 'المرحلة 05 — الصوتيات المتزامنة أوفلاين (SoundPool) ومشهد Sakuga 3D',
    subtitle: 'أصوات لوفي Gear 5، ضحكة سوكونا، وصيحات أستا من res/raw دون تداخل',
    deliverables: [
      'بناء OfflineAnimeAudioManager باستخدام SoundPool + MediaPlayer من ملفات res/raw المحلية مع كتم وضبط الصوت.',
      'منع تداخل الأصوات عند النقر السريع بإيقاف القناة النشطة فورياً قبل تشغيل المؤثر الجديد.',
      'ربط السماح بالترقية إلى Filament / SceneView (SurfaceView شفاف بـ setZOrderOnTop) لتشغيل نماذج GLB 3D بالكامل.',
    ],
    verificationNote: 'النقر المتكرر أو التحوّل لـ Gear 5 أو سوكونا وسماع المؤثر المتزامن مع الحركة دون تداخل.',
  },
];

export const ANDROID_FILES: AndroidFileSpec[] = [
  {
    id: 'gradle-app',
    fileName: 'build.gradle.kts (app)',
    relativePath: 'app/build.gradle.kts',
    layer: 'gradle',
    summary: 'إعدادات المشروع مع Room و Jetpack Compose و Serialization — بدون أي مكتبات Firebase أو تسجيل دخول.',
    code: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
    id("org.jetbrains.kotlin.plugin.serialization")
    id("com.google.devtools.ksp")
}

android {
    namespace = "com.daymate.offline"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.daymate.offline"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
    }

    buildFeatures {
        compose = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2025.02.00"))
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.activity:activity-compose:1.10.0")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.8.7")

    // Room Local Database (100% Offline)
    val roomVersion = "2.6.1"
    implementation("androidx.room:room-runtime:$roomVersion")
    implementation("androidx.room:room-ktx:$roomVersion")
    ksp("androidx.room:room-compiler:$roomVersion")

    // JSON Serialization for Offline Backups & Chibi Character Packs
    implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.7.3")

    // WorkManager for Local Reminders (No Network Needed)
    implementation("androidx.work:work-runtime-ktx:2.10.0")
}`,
  },
  {
    id: 'manifest',
    fileName: 'AndroidManifest.xml',
    relativePath: 'app/src/main/AndroidManifest.xml',
    layer: 'manifest',
    summary: 'التصاريح اللازمة للنافذة العائمة فوق التطبيقات (SYSTEM_ALERT_WINDOW) والتذكيرات المحلية بدون INTERNET permission.',
    code: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- يعمل أوفلاين 100% بدون صلاحية INTERNET -->
    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />

    <application
        android:name=".DayMateApplication"
        android:allowBackup="true"
        android:label="رفيق اليوم"
        android:supportsRtl="true"
        android:theme="@style/Theme.DayMate">

        <!-- يفتح مباشرة على الشاشة الرئيسية بدون تسجيل دخول -->
        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- خدمة الشخصيات التشيبي العائمة فوق التطبيقات -->
        <service
            android:name=".overlay.FloatingMascotService"
            android:enabled="true"
            android:exported="false"
            android:foregroundServiceType="specialUse">
            <property
                android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE"
                android:value="Floating offline chibi assistant mascot overlay" />
        </service>

    </application>
</manifest>`,
  },
  {
    id: 'room-db',
    fileName: 'DayMateDatabase.kt',
    relativePath: 'app/src/main/java/com/daymate/offline/data/local/DayMateDatabase.kt',
    layer: 'data',
    summary: 'قاعدة بيانات Room المحلية للمهام المرنة ومفكرة التعلّم وتفضيلات الشخصية التشيبي.',
    code: `package com.daymate.offline.data.local

import android.content.Context
import androidx.room.*
import kotlinx.coroutines.flow.Flow
import kotlinx.serialization.Serializable

enum class TimePeriod { MORNING, AFTERNOON, EVENING }
enum class NoteCategory { WORD, IDEA, LEARNING }
enum class DialogueTone { SARCASTIC, ENERGETIC, CALM, BRIEF }

@Serializable
@Entity(tableName = "tasks")
data class TaskEntity(
    @PrimaryKey val id: String,
    val title: String,
    val period: TimePeriod,
    val completed: Boolean = false,
    val reminderTime: String? = null,
    val createdAt: Long = System.currentTimeMillis()
)

@Serializable
@Entity(tableName = "quick_notes")
data class NoteEntity(
    @PrimaryKey val id: String,
    val content: String,
    val detail: String = "",
    val category: NoteCategory = NoteCategory.LEARNING,
    val reviewedCount: Int = 0,
    val createdAt: Long = System.currentTimeMillis()
)

@Entity(tableName = "mascot_prefs")
data class MascotPrefsEntity(
    @PrimaryKey val id: Int = 1,
    val activePackId: String = "onepiece-chibi",
    val transformed: Boolean = false,
    val tone: DialogueTone = DialogueTone.SARCASTIC,
    val sizeDp: Int = 84,
    val alpha: Float = 0.96f,
    val minimized: Boolean = false,
    val quietNotifications: Boolean = true,
    val autoRoam: Boolean = true,
    val soundEnabled: Boolean = true,
    val soundVolume: Float = 0.8f,
    val overlayEnabled: Boolean = false,
    val darkMode: Boolean = false
)

@Dao
interface DayMateDao {
    @Query("SELECT * FROM tasks ORDER BY createdAt DESC")
    fun observeTasks(): Flow<List<TaskEntity>>

    @Query("SELECT * FROM tasks")
    suspend fun getAllTasksOnce(): List<TaskEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertTask(task: TaskEntity)

    @Query("UPDATE tasks SET completed = 1 WHERE id = :taskId")
    suspend fun markTaskCompleted(taskId: String)

    @Query("UPDATE tasks SET period = :newPeriod WHERE id = :taskId")
    suspend fun shiftSingleTaskPeriod(taskId: String, newPeriod: TimePeriod)

    @Query("UPDATE tasks SET period = :newPeriod WHERE period = :oldPeriod AND completed = 0")
    suspend fun shiftUnfinishedPeriod(oldPeriod: TimePeriod, newPeriod: TimePeriod)

    @Query("SELECT * FROM quick_notes ORDER BY reviewedCount ASC, createdAt DESC")
    fun observeNotes(): Flow<List<NoteEntity>>

    @Query("SELECT * FROM quick_notes")
    suspend fun getAllNotesOnce(): List<NoteEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertNote(note: NoteEntity)

    @Query("UPDATE quick_notes SET reviewedCount = reviewedCount + 1 WHERE id = :noteId")
    suspend fun markNoteReviewed(noteId: String)

    @Query("SELECT * FROM mascot_prefs WHERE id = 1")
    fun observePrefs(): Flow<MascotPrefsEntity?>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun savePrefs(prefs: MascotPrefsEntity)
}

@Database(
    entities = [TaskEntity::class, NoteEntity::class, MascotPrefsEntity::class],
    version = 1,
    exportSchema = false
)
abstract class DayMateDatabase : RoomDatabase() {
    abstract fun dao(): DayMateDao

    companion object {
        @Volatile private var INSTANCE: DayMateDatabase? = null

        fun getInstance(context: Context): DayMateDatabase {
            return INSTANCE ?: synchronized(this) {
                Room.databaseBuilder(
                    context.applicationContext,
                    DayMateDatabase::class.java,
                    "daymate_offline.db"
                ).build().also { INSTANCE = it }
            }
        }
    }
}`,
  },
  {
    id: 'character-pack',
    fileName: 'CharacterPackLoader.kt',
    relativePath: 'app/src/main/java/com/daymate/offline/domain/pack/CharacterPackLoader.kt',
    layer: 'domain',
    summary: 'حزم الشخصيات الثلاثية الأبعاد بأبعادها الحقيقية وتحوّلاتها (لوفي Gear 5، يوجي ↔ سوكونا، أستا × ليبي) مع استيراد صور محلية.',
    code: `package com.daymate.offline.domain.pack

import android.content.Context
import android.net.Uri
import com.daymate.offline.data.local.DialogueTone
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.io.File

@Serializable
data class CharacterPackConfig(
    val id: String,
    val name: String,
    val transformedName: String? = null,
    val transformationLabel: String? = null,
    val worldLabel: String,
    val bubbleBgHex: String,
    val bubbleTextHex: String,
    val accentHex: String,
    val avatarFileName: String,
    val transformedAvatarFileName: String? = null,
    val signatureMoveTitle: String,
    val signatureQuote: String,
    val toneTemplates: Map<DialogueTone, List<String>>,
    val transformedToneTemplates: Map<DialogueTone, List<String>>? = null,
    val multiTapQuotes: List<String>,
    val runawayQuote: String,
    val celebrateQuote: String,
    val isBuiltIn: Boolean = false
)

class CharacterPackLoader(private val context: Context) {

    private val json = Json { ignoreUnknownKeys = true; prettyPrint = true }
    private val packsRoot: File get() = File(context.filesDir, "chibi_packs").apply { mkdirs() }

    fun loadAllPacks(): List<CharacterPackConfig> {
        val customPacks = packsRoot.listFiles()
            ?.filter { it.isDirectory }
            ?.mapNotNull { dir ->
                val configFile = File(dir, "pack.json")
                if (configFile.exists()) {
                    runCatching { json.decodeFromString<CharacterPackConfig>(configFile.readText()) }.getOrNull()
                } else null
            } ?: emptyList()

        return builtInAnimePacks() + customPacks
    }

    fun resolveAvatarFile(pack: CharacterPackConfig): File? {
        val file = File(File(packsRoot, pack.id), pack.avatarFileName)
        return if (file.exists()) file else null
    }

    fun importCustomPack(
        id: String,
        name: String,
        worldLabel: String,
        imageUri: Uri,
        customPhrase: String
    ): CharacterPackConfig {
        val packDir = File(packsRoot, id).apply { mkdirs() }
        val avatarName = "anime_avatar.png"
        context.contentResolver.openInputStream(imageUri)?.use { input ->
            File(packDir, avatarName).outputStream().use { output -> input.copyTo(output) }
        }

        val config = CharacterPackConfig(
            id = id,
            name = name,
            worldLabel = worldLabel,
            bubbleBgHex = "#FFFBEB",
            bubbleTextHex = "#451A03",
            accentHex = "#DC2626",
            avatarFileName = avatarName,
            signatureMoveTitle = "التقنية الخاصة ✨",
            signatureQuote = "التقنية الخاصة!! هيّا لننهي «{item}» بطاقة مذهلة!!",
            toneTemplates = mapOf(
                DialogueTone.SARCASTIC to listOf(customPhrase),
                DialogueTone.ENERGETIC to listOf("هيا بنا!! $customPhrase"),
                DialogueTone.CALM to listOf("تذكير لطيف: $customPhrase"),
                DialogueTone.BRIEF to listOf("مهمة: «{item}».")
            ),
            multiTapQuotes = listOf("توقف عن النقر السريع على رأسي! اذهب وأنجز ملاحظتك!"),
            runawayQuote = "هربت إلى الطرف الآخر! لن تمسك بي قبل أن تراجع ملاحظتك!",
            celebrateQuote = "رائع!! إنجاز يستحق ألف نجمة!",
            isBuiltIn = false
        )
        File(packDir, "pack.json").writeText(json.encodeToString(config))
        return config
    }

    private fun builtInAnimePacks(): List<CharacterPackConfig> = listOf(
        CharacterPackConfig(
            id = "onepiece-chibi",
            name = "مونكي دي لوفي",
            transformedName = "لوفي — Gear 5",
            transformationLabel = "تفعيل Gear 5 ☁️",
            worldLabel = "ون بيس · التحول الأبيض",
            bubbleBgHex = "#FFFBEB",
            bubbleTextHex = "#451A03",
            accentHex = "#DC2626",
            avatarFileName = "anime_3d_luffy_base",
            transformedAvatarFileName = "anime_3d_luffy_gear5",
            signatureMoveTitle = "التحوّل إلى Gear 5 — نبض الحرية ☁️",
            signatureQuote = "شيشيشي!! Gear 5!! قفزة مطاطية حرة لإنجاز «{item}» الآن!!",
            isBuiltIn = true,
            toneTemplates = mapOf(
                DialogueTone.SARCASTIC to listOf("هل نسيت «{item}» أم كنت تبحث عن قطعة لحم عملاقة؟!"),
                DialogueTone.ENERGETIC to listOf("مغامرة جديدة!! «{item}» هي الكنز القادم — لننطلق!"),
                DialogueTone.CALM to listOf("استراحة على متن ساني غو؛ راجع «{item}» بهدوء."),
                DialogueTone.BRIEF to listOf("كنز اليوم: «{item}»!")
            ),
            transformedToneTemplates = mapOf(
                DialogueTone.SARCASTIC to listOf("شيشيشي!! أنا Gear 5 وأرى أن «{item}» تهرب منك مثل المطاط!"),
                DialogueTone.ENERGETIC to listOf("هاهاها!! طاقة Gear 5 في القمة!! لنطوِ «{item}» بضحكة واحدة!!"),
                DialogueTone.CALM to listOf("الغيوم البيضاء هادئة... خطوة مرحة نحو «{item}»."),
                DialogueTone.BRIEF to listOf("Gear 5: «{item}»!!")
            ),
            multiTapQuotes = listOf("أوي! توقف عن نقر قبعتي القشية! اذهب وأنجز ملاحظتك!!"),
            runawayQuote = "شيشيشي! قفزة مطاطية للطرف الآخر! راجع ملاحظتك أولاً!",
            celebrateQuote = "رائع!! هذا يستحق وليمة لحم واحتفالاً على إيقاع نيكا!!"
        ),
        CharacterPackConfig(
            id = "jjk-chibi",
            name = "إيتادوري يوجي",
            transformedName = "ريومين سوكونا",
            transformationLabel = "سيطرة سوكونا 👁️",
            worldLabel = "جوجوتسو كايسن · تبديل الجسد",
            bubbleBgHex = "#0F172A",
            bubbleTextHex = "#F8FAFC",
            accentHex = "#BE123C",
            avatarFileName = "anime_3d_yuji_base",
            transformedAvatarFileName = "anime_3d_sukuna_form",
            signatureMoveTitle = "تبديل سوكونا — ضريح الشر 👁️",
            signatureQuote = "هل تظن أنك تستطيع تجاهل هذه الملاحظة؟! أنجز «{item}» فوراً!!",
            isBuiltIn = true,
            toneTemplates = mapOf(
                DialogueTone.SARCASTIC to listOf("يا صاح، لا تؤجل «{item}» وإلا أخذ سوكونا السيطرة الآن!"),
                DialogueTone.ENERGETIC to listOf("هيا يا بطل! سننهي «{item}» بلكمة الوميض الأسود!!"),
                DialogueTone.CALM to listOf("تركيز هادئ من يوجي: خمس دقائق لإنهاء «{item}»."),
                DialogueTone.BRIEF to listOf("يوجي: «{item}».")
            ),
            transformedToneTemplates = mapOf(
                DialogueTone.SARCASTIC to listOf("هل تظن أنك تستطيع تجاهل هذه الملاحظة؟! «{item}» بانتظارك أيها المتكاسل!"),
                DialogueTone.ENERGETIC to listOf("ارفع إيقاعك وأنهِ «{item}» حالاً، وإلا قطعت وقت التسويف!"),
                DialogueTone.CALM to listOf("سوكونا يراقب صمتك... أنجز «{item}» دون أعذار."),
                DialogueTone.BRIEF to listOf("سوكونا: «{item}» فوراً!")
            ),
            multiTapQuotes = listOf("انتبه!! النقر المستمر سيوقظ سوكونا فوراً! أنجز ملاحظتك!"),
            runawayQuote = "خطوة وميض خاطفة للجهة الأخرى! لن تهرب من تذكيري!",
            celebrateQuote = "عمل نظيف! حتى سوكونا اعترف بإنجازك هذه المرة!"
        ),
        CharacterPackConfig(
            id = "asta-chibi",
            name = "أستا",
            transformedName = "أستا × ليبي (الاندماج الشيطاني)",
            transformationLabel = "اندماج ليبي ⚔️",
            worldLabel = "بلاك كلوفر · Union",
            bubbleBgHex = "#18181B",
            bubbleTextHex = "#FAFAFA",
            accentHex = "#DC2626",
            avatarFileName = "anime_3d_asta_base",
            transformedAvatarFileName = "anime_3d_asta_union",
            signatureMoveTitle = "اتحاد الشيطان — قاطع مضاد السحر ⚔️",
            signatureQuote = "أستا × ليبي Union!! سنقطع كل التسويف وننهي «{item}»!!",
            isBuiltIn = true,
            toneTemplates = mapOf(
                DialogueTone.SARCASTIC to listOf("1000 تمرين ضغط عقاباً على تأجيل «{item}»! لنبدأ الآن!!"),
                DialogueTone.ENERGETIC to listOf("سحري هو عدم الاستسلام!! أكمل «{item}» الآن!!"),
                DialogueTone.CALM to listOf("خطوة ثابتة نحو «{item}» أقوى من أي سحر."),
                DialogueTone.BRIEF to listOf("لا تستسلم: «{item}»!!")
            ),
            transformedToneTemplates = mapOf(
                DialogueTone.SARCASTIC to listOf("بدرع ليبي الأسود سنقطع أعذار «{item}» إلى نصفين!!"),
                DialogueTone.ENERGETIC to listOf("اندماج الشيطان مكتمل!! حطّم «{item}» بضربة واحدة الآن!!"),
                DialogueTone.CALM to listOf("أنا وليبي ننتظر إنجازك لـ «{item}» بعزيمة كاملة."),
                DialogueTone.BRIEF to listOf("Union: «{item}»!!")
            ),
            multiTapQuotes = listOf("آآآه!! توقف عن النقر على عصابة رأسي!! اذهب لإنهاء ملاحظتك!!"),
            runawayQuote = "اندفاعة تدريب سريعة للطرف الآخر!! لا تنسَ مهمتك!!",
            celebrateQuote = "مدهش!! أصبحت وليبي أقوى بمهمة كاملة!!"
        )
    )
}`,
  },
  {
    id: 'dialogue-engine',
    fileName: 'OfflineDialogueEngine.kt',
    relativePath: 'app/src/main/java/com/daymate/offline/domain/dialogue/OfflineDialogueEngine.kt',
    layer: 'domain',
    summary: 'محرك توليد التعليقات الطريفة وردود الفعل الساخرة محلياً من ملاحظات ومهام المستخدم دون إنترنت.',
    code: `package com.daymate.offline.domain.dialogue

import com.daymate.offline.data.local.DialogueTone
import com.daymate.offline.data.local.NoteEntity
import com.daymate.offline.data.local.TaskEntity
import com.daymate.offline.domain.pack.CharacterPackConfig

data class SpeechResult(
    val text: String,
    val linkedTaskId: String? = null,
    val linkedNoteId: String? = null
)

class OfflineDialogueEngine {

    fun generateLine(
        pack: CharacterPackConfig,
        tone: DialogueTone,
        notes: List<NoteEntity>,
        tasks: List<TaskEntity>,
        explicitTriggerText: String? = null,
        transformed: Boolean = false
    ): SpeechResult {
        val activeMap = if (transformed && pack.transformedToneTemplates != null) {
            pack.transformedToneTemplates
        } else {
            pack.toneTemplates
        }
        val templates = activeMap[tone]
            ?: activeMap[DialogueTone.CALM]
            ?: listOf("تذكير: «{item}»")

        if (!explicitTriggerText.isNullOrBlank()) {
            return SpeechResult(text = templates.random().replace("{item}", clip(explicitTriggerText)))
        }

        val pendingTasks = tasks.filter { !it.completed }

        return when {
            notes.isNotEmpty() && (pendingTasks.isEmpty() || (0..10).random() > 4) -> {
                val note = notes.sortedBy { it.reviewedCount }.take(3).random()
                SpeechResult(
                    text = templates.random().replace("{item}", clip(note.content)),
                    linkedNoteId = note.id
                )
            }
            pendingTasks.isNotEmpty() -> {
                val task = pendingTasks.random()
                SpeechResult(
                    text = templates.random().replace("{item}", clip(task.title)),
                    linkedTaskId = task.id
                )
            }
            else -> SpeechResult(text = "أضف ملاحظة أو مهمة صغيرة لأقرأها لك!")
        }
    }

    fun generateMultiTapLine(pack: CharacterPackConfig): String =
        pack.multiTapQuotes.randomOrNull() ?: "توقف عن النقر على رأسي! اذهب وأنجز ملاحظتك!"

    fun generateSignatureLine(
        pack: CharacterPackConfig,
        notes: List<NoteEntity>,
        tasks: List<TaskEntity>
    ): SpeechResult {
        val task = tasks.firstOrNull { !it.completed }
        val note = notes.firstOrNull()
        val itemText = task?.title ?: note?.content ?: "ملاحظاتك اليوم"
        return SpeechResult(
            text = pack.signatureQuote.replace("{item}", clip(itemText)),
            linkedTaskId = task?.id,
            linkedNoteId = if (task == null) note?.id else null
        )
    }

    private fun clip(text: String, max: Int = 44): String {
        val clean = text.trim()
        return if (clean.length <= max) clean else clean.take(max - 1) + "…"
    }
}`,
  },
  {
    id: 'permission-helper',
    fileName: 'OverlayPermissionHelper.kt',
    relativePath: 'app/src/main/java/com/daymate/offline/overlay/OverlayPermissionHelper.kt',
    layer: 'overlay',
    summary: 'إدارة صلاحية SYSTEM_ALERT_WINDOW وتشغيل خدمة الشخصية التشيبي العائمة فوق التطبيقات.',
    code: `package com.daymate.offline.overlay

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings

object OverlayPermissionHelper {

    fun canDrawOverlays(context: Context): Boolean = Settings.canDrawOverlays(context)

    fun buildPermissionIntent(context: Context): Intent {
        return Intent(
            Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
            Uri.parse("package:\${context.packageName}")
        ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    }

    fun startFloatingMascot(context: Context) {
        if (!canDrawOverlays(context)) return
        val intent = Intent(context, FloatingMascotService::class.java).apply {
            action = FloatingMascotService.ACTION_SHOW
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            context.startForegroundService(intent)
        } else {
            context.startService(intent)
        }
    }

    fun stopFloatingMascot(context: Context) {
        context.stopService(Intent(context, FloatingMascotService::class.java))
    }
}`,
  },
  {
    id: 'offline-audio',
    fileName: 'OfflineAnimeAudioManager.kt',
    relativePath: 'app/src/main/java/com/daymate/offline/audio/OfflineAnimeAudioManager.kt',
    layer: 'domain',
    summary: 'مدير الصوتيات والمؤثرات المتزامن 100% أوفلاين عبر SoundPool وملفات res/raw مع منع التداخل عند النقر السريع.',
    code: `package com.daymate.offline.audio

import android.content.Context
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.media.SoundPool
import com.daymate.offline.R

enum class AnimeAudioCue {
    TAP, MULTI_TAP, TRANSFORM, REVERT, DASH, POSTPONE, CELEBRATE
}

class OfflineAnimeAudioManager(private val context: Context) {

    private val audioAttrs = AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_ASSISTANCE_SONIFICATION)
        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
        .build()

    private val soundPool = SoundPool.Builder()
        .setMaxStreams(2)
        .setAudioAttributes(audioAttrs)
        .build()

    private var activeVoicePlayer: MediaPlayer? = null
    private var activeStreamId: Int = 0
    private var duckUntilMillis: Long = 0L

    // تحميل مؤثرات res/raw المحلية مسبقاً لتشغيل فوري دون تأخير أو إنترنت
    private val sfxMap = mapOf(
        "luffy_boing" to soundPool.load(context, R.raw.sfx_luffy_rubber_boing, 1),
        "gear5_drums" to soundPool.load(context, R.raw.sfx_gear5_drums_laugh, 1),
        "yuji_snap" to soundPool.load(context, R.raw.sfx_yuji_flash_snap, 1),
        "sukuna_curse" to soundPool.load(context, R.raw.sfx_sukuna_chuckle_curse, 1),
        "asta_slash" to soundPool.load(context, R.raw.sfx_asta_antimagic_slash, 1),
        "celebrate" to soundPool.load(context, R.raw.sfx_anime_celebrate, 1)
    )

    fun stopAll() {
        if (activeStreamId != 0) {
            soundPool.stop(activeStreamId)
            activeStreamId = 0
        }
        activeVoicePlayer?.let {
            runCatching {
                if (it.isPlaying) it.stop()
                it.release()
            }
        }
        activeVoicePlayer = null
    }

    /** صوتيات الخطوات والرفرفة المتزامنة مع دورة المشي (مع خفض تلقائي وقت الحوار) */
    fun playFootstepFoley(packId: String, transformed: Boolean, isFlashStep: Boolean, enabled: Boolean, volume: Float) {
        if (!enabled || volume <= 0.02f || System.currentTimeMillis() < duckUntilMillis) return
        val foleyVol = (volume * 0.24f).coerceIn(0.02f, 0.35f)
        val key = when {
            isFlashStep -> "yuji_snap"
            packId == "onepiece-chibi" && transformed -> "gear5_drums"
            packId == "onepiece-chibi" -> "luffy_boing"
            packId == "jjk-chibi" && transformed -> "sukuna_curse"
            packId == "jjk-chibi" -> "yuji_snap"
            else -> "asta_slash"
        }
        sfxMap[key]?.let { id -> soundPool.play(id, foleyVol, foleyVol, 0, 0, if (isFlashStep) 1.25f else 1.0f) }
    }

    fun playCue(
        packId: String,
        cue: AnimeAudioCue,
        transformed: Boolean,
        enabled: Boolean,
        volume: Float
    ) {
        if (!enabled || volume <= 0.02f) return
        stopAll() // إيقاف أي صوت سابق فوراً لمنع التداخل
        duckUntilMillis = System.currentTimeMillis() + 950L

        val soundKey = when {
            cue == AnimeAudioCue.CELEBRATE -> "celebrate"
            packId == "onepiece-chibi" && (cue == AnimeAudioCue.TRANSFORM || transformed) -> "gear5_drums"
            packId == "onepiece-chibi" -> "luffy_boing"
            packId == "jjk-chibi" && (cue == AnimeAudioCue.TRANSFORM || cue == AnimeAudioCue.POSTPONE || transformed) -> "sukuna_curse"
            packId == "jjk-chibi" -> "yuji_snap"
            packId == "asta-chibi" -> "asta_slash"
            else -> "luffy_boing"
        }

        val sampleId = sfxMap[soundKey] ?: return
        activeStreamId = soundPool.play(sampleId, volume, volume, 1, 0, 1.0f)

        val voiceRes = when {
            packId == "jjk-chibi" && (cue == AnimeAudioCue.POSTPONE || cue == AnimeAudioCue.TRANSFORM) ->
                R.raw.voice_sukuna_ignore_note
            packId == "onepiece-chibi" && cue == AnimeAudioCue.TRANSFORM ->
                R.raw.voice_luffy_gear5_laugh
            packId == "asta-chibi" && cue == AnimeAudioCue.TRANSFORM ->
                R.raw.voice_asta_union_shout
            else -> null
        }
        if (voiceRes != null) {
            activeVoicePlayer = MediaPlayer.create(context, voiceRes)?.apply {
                setVolume(volume, volume)
                setOnCompletionListener { mp ->
                    mp.release()
                    if (activeVoicePlayer === mp) activeVoicePlayer = null
                }
                start()
            }
        }
    }

    fun release() {
        stopAll()
        soundPool.release()
    }
}`,
  },
  {
    id: 'procedural-ik',
    fileName: 'ProceduralLocomotionEngine.kt',
    relativePath: 'app/src/main/java/com/daymate/offline/motion/ProceduralLocomotionEngine.kt',
    layer: 'overlay',
    summary: 'محرك الحركة الإجرائية (Procedural Gait & Spring-Bone Physics) بدون انزلاق للقدمين مع دوران 3 محاور وموجات الخطوات.',
    code: `package com.daymate.offline.motion

import kotlin.math.abs
import kotlin.math.hypot
import kotlin.math.sin

enum class CharacterGaitProfile {
    LUFFY_BASE, LUFFY_GEAR5, YUJI_BASE, SUKUNA_FORM, ASTA_BASE, ASTA_DEVIL_UNION
}

enum class FootContactEvent {
    NONE, DUST_PUFF, RUBBER_BOUNCE, CURSED_RIPPLE, ANTIMAGIC_SPARK
}

data class SpringBoneDamper(var value: Float = 0f, var velocity: Float = 0f) {
    fun step(target: Float, stiffness: Float, damping: Float, dt: Float): Float {
        val force = (target - value) * stiffness
        velocity = (velocity + force * dt) * (1f - damping * dt).coerceAtLeast(0f)
        value += velocity * dt
        return value
    }
}

data class LocomotionFrame(
    val posX: Float,
    val posY: Float,
    val yawDeg: Float,
    val pitchDeg: Float,
    val rollDeg: Float,
    val depthZ: Float,
    val squashX: Float,
    val squashY: Float,
    val secondaryLagDeg: Float,
    val isFlashStepping: Boolean,
    val contactEvent: FootContactEvent
)

class ProceduralLocomotionEngine(startX: Float, startY: Float) {
    var x = startX; private set
    var y = startY; private set
    var targetX = startX
    var targetY = startY
    var active = false

    private var vx = 0f
    private var vy = 0f
    private var stridePhase = 0f
    private val hairCapeSpring = SpringBoneDamper()

    /**
     * تحديث فيزيائي 60fps: سرعة دورة المشي متناسبة مع السرعة الأرضية لمنع Foot-Sliding،
     * مع فيزياء النوابض الثانوية (Spring-Bone) للشعر، القبعة القشية، العباءة، والأجنحة.
     */
    fun stepFrame(profile: CharacterGaitProfile, dtSec: Float): LocomotionFrame {
        val dt = dtSec.coerceIn(0.008f, 0.05f)
        val dx = targetX - x
        val dy = targetY - y
        val dist = hypot(dx, dy)
        val prevSin = sin(stridePhase)
        var contactEvent = FootContactEvent.NONE
        var flashStep = false

        if (active && dist > 4f) {
            val dirX = dx / dist
            val dirY = dy / dist
            val (maxSpeed, accel, cadence) = when (profile) {
                CharacterGaitProfile.LUFFY_BASE -> Triple(250f, 880f, 12.2f)
                CharacterGaitProfile.LUFFY_GEAR5 -> Triple(320f, 1150f, 10.5f)
                CharacterGaitProfile.YUJI_BASE -> Triple(275f, 1080f, 13.5f)
                CharacterGaitProfile.SUKUNA_FORM -> if (dist > 130f) {
                    flashStep = true; Triple(760f, 3800f, 8f)
                } else Triple(145f, 650f, 6.2f)
                CharacterGaitProfile.ASTA_BASE -> Triple(290f, 1180f, 14.5f)
                CharacterGaitProfile.ASTA_DEVIL_UNION -> Triple(480f, 1950f, 9f)
            }

            val prevVx = vx
            vx += (dirX * maxSpeed - vx).coerceIn(-accel * dt, accel * dt)
            vy += (dirY * maxSpeed - vy).coerceIn(-accel * dt, accel * dt)
            x += vx * dt
            y += vy * dt

            val speedNorm = (hypot(vx, vy) / maxSpeed).coerceIn(0.2f, 1.35f)
            stridePhase += cadence * speedNorm * dt
            val nextSin = sin(stridePhase)

            if ((prevSin >= 0f && nextSin < 0f) || (prevSin <= 0f && nextSin > 0f)) {
                contactEvent = when (profile) {
                    CharacterGaitProfile.LUFFY_GEAR5 -> FootContactEvent.RUBBER_BOUNCE
                    CharacterGaitProfile.SUKUNA_FORM -> FootContactEvent.CURSED_RIPPLE
                    CharacterGaitProfile.ASTA_DEVIL_UNION -> FootContactEvent.ANTIMAGIC_SPARK
                    else -> FootContactEvent.DUST_PUFF
                }
            }

            val ax = (vx - prevVx) / dt
            hairCapeSpring.step((-ax * 0.015f - vx * 0.032f).coerceIn(-26f, 26f), 140f, 10f, dt)
        } else {
            active = false
            vx *= (1f - 14f * dt).coerceAtLeast(0f)
            vy *= (1f - 14f * dt).coerceAtLeast(0f)
            hairCapeSpring.step(0f, 150f, 9f, dt)
            stridePhase += 2.2f * dt
        }

        val absS = abs(sin(stridePhase))
        val squashY = if (profile == CharacterGaitProfile.LUFFY_GEAR5 && active) 1f + (absS - 0.45f) * 0.24f else 1f
        val squashX = (2f - squashY).coerceIn(0.82f, 1.24f)

        return LocomotionFrame(
            posX = x,
            posY = y,
            yawDeg = (vx * 0.09f).coerceIn(-34f, 34f),
            pitchDeg = (-vy * 0.055f).coerceIn(-16f, 16f),
            rollDeg = (vx * if (profile == CharacterGaitProfile.ASTA_DEVIL_UNION) 0.055f else 0.032f).coerceIn(-24f, 24f),
            depthZ = if (flashStep) 38f else (hypot(vx, vy) * 0.08f).coerceIn(0f, 34f),
            squashX = squashX,
            squashY = squashY,
            secondaryLagDeg = hairCapeSpring.value,
            isFlashStepping = flashStep,
            contactEvent = contactEvent
        )
    }
}`,
  },
  {
    id: 'floating-service',
    fileName: 'FloatingMascotService.kt',
    relativePath: 'app/src/main/java/com/daymate/offline/overlay/FloatingMascotService.kt',
    layer: 'overlay',
    summary: 'خدمة WindowManager الكاملة للمجسمات ثلاثية الأبعاد: دوران 3D بالمحاور الثلاثة (Yaw / Pitch / Roll / Z-Depth)، التحوّلات الحية (Gear 5، سوكونا، ليبي)، وفقاعة تذكير تفاعلية.',
    code: `package com.daymate.offline.overlay

import android.animation.AnimatorSet
import android.animation.ObjectAnimator
import android.animation.ValueAnimator
import android.app.*
import android.content.Intent
import android.graphics.*
import android.graphics.drawable.GradientDrawable
import android.os.*
import android.view.*
import android.view.animation.OvershootInterpolator
import android.widget.Button
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import androidx.core.app.NotificationCompat
import com.daymate.offline.MainActivity
import com.daymate.offline.R
import com.daymate.offline.audio.AnimeAudioCue
import com.daymate.offline.audio.OfflineAnimeAudioManager
import com.daymate.offline.data.local.DayMateDatabase
import com.daymate.offline.data.local.MascotPrefsEntity
import com.daymate.offline.data.local.TimePeriod
import com.daymate.offline.domain.dialogue.OfflineDialogueEngine
import com.daymate.offline.domain.dialogue.SpeechResult
import com.daymate.offline.domain.pack.CharacterPackConfig
import com.daymate.offline.domain.pack.CharacterPackLoader
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.firstOrNull
import kotlin.math.abs

enum class ChibiPoseState {
    IDLE, REMIND, DRAG, SINGLE_TAP, MULTI_TAP, SIGNATURE_MOVE, POSTPONE, CELEBRATE
}

class FloatingMascotService : Service() {

    companion object {
        const val ACTION_SHOW = "com.daymate.ACTION_SHOW"
        const val ACTION_TRIGGER_REMINDER = "com.daymate.ACTION_TRIGGER_REMINDER"
        const val EXTRA_REMINDER_TEXT = "extra_reminder_text"
        private const val CHANNEL_ID = "daymate_chibi_overlay"
        private const val NOTIF_ID = 1001
    }

    private lateinit var windowManager: WindowManager
    // للنماذج ثلاثية الأبعاد GLB بالكامل: يُستبدل ImageView بـ SceneView/Filament SurfaceView مع setZOrderOnTop(true) وشفافية PixelFormat.TRANSLUCENT
    private lateinit var avatarView: ImageView
    private lateinit var avatarParams: WindowManager.LayoutParams

    private var bubbleContainer: LinearLayout? = null
    private val tapTimestamps = mutableListOf<Long>()

    private val serviceScope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    private val dialogueEngine = OfflineDialogueEngine()
    private lateinit var packLoader: CharacterPackLoader
    private lateinit var audioManager: OfflineAnimeAudioManager
    private lateinit var db: DayMateDatabase

    private val mainHandler = Handler(Looper.getMainLooper())
    private val hideBubbleRunnable = Runnable { removeBubble() }

    override fun onCreate() {
        super.onCreate()
        windowManager = getSystemService(WINDOW_SERVICE) as WindowManager
        packLoader = CharacterPackLoader(this)
        audioManager = OfflineAnimeAudioManager(this)
        db = DayMateDatabase.getInstance(this)

        createNotificationChannel()
        startForeground(NOTIF_ID, buildPersistentNotification())
        setupFloatingMascot()
        observePrefsChanges()
        playChibiEntranceHop()
        startScreenRoaming()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_TRIGGER_REMINDER) {
            val reminderText = intent.getStringExtra(EXTRA_REMINDER_TEXT)
            playChibiEntranceHop()
            showMascotSpeech(explicitText = reminderText)
        }
        return START_STICKY
    }

    private fun setupFloatingMascot() {
        val density = resources.displayMetrics.density
        val initialHeightPx = (84 * density).toInt()
        val initialWidthPx = (64 * density).toInt()

        // عرض جسم الشخصية كاملاً بدون خلفية + مسافة كاميرا 3D حقيقية للـ Yaw / Pitch / Roll
        avatarView = ImageView(this).apply {
            scaleType = ImageView.ScaleType.FIT_CENTER
            background = null
            clipToOutline = false
            cameraDistance = 6500f * density
            translationZ = 28f * density
            setLayerType(View.LAYER_TYPE_HARDWARE, null)
            setImageResource(resolveBuiltInDrawable("onepiece-chibi", transformed = false))
        }

        avatarParams = WindowManager.LayoutParams(
            initialWidthPx,
            initialHeightPx,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = 24
            y = 260
        }

        attachDragAndTapListener()
        windowManager.addView(avatarView, avatarParams)
    }

    private fun attachDragAndTapListener() {
        var initialX = 0
        var initialY = 0
        var touchStartX = 0f
        var touchStartY = 0f
        var lastRawX = 0f
        var lastRawY = 0f
        var isDragging = false

        avatarView.setOnTouchListener { _, event ->
            when (event.action) {
                MotionEvent.ACTION_DOWN -> {
                    initialX = avatarParams.x
                    initialY = avatarParams.y
                    touchStartX = event.rawX
                    touchStartY = event.rawY
                    lastRawX = event.rawX
                    lastRawY = event.rawY
                    isDragging = false
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val dx = (event.rawX - touchStartX).toInt()
                    val dy = (event.rawY - touchStartY).toInt()
                    val vx = event.rawX - lastRawX
                    val vy = event.rawY - lastRawY
                    lastRawX = event.rawX
                    lastRawY = event.rawY

                    if (abs(dx) > 10 || abs(dy) > 10) {
                        isDragging = true
                        removeBubble()
                        avatarParams.x = initialX + dx
                        avatarParams.y = initialY + dy
                        apply3DLocomotion(vx = vx, vy = vy, depthPx = 22f)
                        windowManager.updateViewLayout(avatarView, avatarParams)
                    }
                    true
                }
                MotionEvent.ACTION_UP -> {
                    resetTransformPivot()
                    if (!isDragging) handleMascotTap() else snapToNearestEdge()
                    true
                }
                else -> false
            }
        }
    }

    private fun apply3DLocomotion(vx: Float, vy: Float, depthPx: Float) {
        val density = resources.displayMetrics.density
        avatarView.pivotX = avatarView.width / 2f
        avatarView.pivotY = avatarView.height * 0.72f
        avatarView.rotationY = (vx * 2.4f).coerceIn(-38f, 38f) // Yaw باتجاه الحركة
        avatarView.rotationX = (-vy * 1.4f).coerceIn(-16f, 16f) // Pitch للعمق
        avatarView.rotation = (vx * 0.9f).coerceIn(-18f, 18f) // Roll خفيف عند الانحناء
        avatarView.translationZ = (28f + depthPx) * density
    }

    private fun handleMascotTap() {
        val now = System.currentTimeMillis()
        tapTimestamps.removeAll { now - it > 1300L }
        tapTimestamps.add(now)

        if (tapTimestamps.size >= 3) {
            tapTimestamps.clear()
            playDizzyOrAngryReaction()
        } else if (bubbleContainer == null && (0..10).random() == 0) {
            playRunawayDodgeAndPeek()
        } else {
            serviceScope.launch {
                val pack = getActivePack()
                playPoseForCharacter(pack.id, ChibiPoseState.SINGLE_TAP)
                showMascotSpeech()
            }
        }
    }

    private fun resolveBuiltInDrawable(packId: String, transformed: Boolean): Int = when (packId) {
        "onepiece-chibi" -> if (transformed) R.drawable.anime_3d_luffy_gear5 else R.drawable.anime_3d_luffy_base
        "jjk-chibi" -> if (transformed) R.drawable.anime_3d_sukuna_form else R.drawable.anime_3d_yuji_base
        "asta-chibi" -> if (transformed) R.drawable.anime_3d_asta_union else R.drawable.anime_3d_asta_base
        else -> R.drawable.anime_3d_luffy_base
    }

    private fun resetTransformPivot() {
        val density = resources.displayMetrics.density
        avatarView.pivotX = avatarView.width / 2f
        avatarView.pivotY = avatarView.height.toFloat()
        avatarView.rotation = 0f
        avatarView.rotationX = 0f
        avatarView.rotationY = 0f
        avatarView.translationX = 0f
        avatarView.translationY = 0f
        avatarView.translationZ = 28f * density
        avatarView.alpha = 1f
    }

    private fun playChibiEntranceHop() {
        avatarView.scaleX = 0.6f
        avatarView.scaleY = 0.6f
        AnimatorSet().apply {
            playTogether(
                ObjectAnimator.ofFloat(avatarView, View.SCALE_X, 0.6f, 1.15f, 1f),
                ObjectAnimator.ofFloat(avatarView, View.SCALE_Y, 0.6f, 1.15f, 1f),
                ObjectAnimator.ofFloat(avatarView, View.TRANSLATION_Y, 24f, -18f, 0f)
            )
            duration = 480
            interpolator = OvershootInterpolator()
            start()
        }
    }

    private fun playChibiHappyJump() {
        AnimatorSet().apply {
            playTogether(
                ObjectAnimator.ofFloat(avatarView, View.TRANSLATION_Y, 0f, -24f, 4f, 0f),
                ObjectAnimator.ofFloat(avatarView, View.SCALE_X, 1f, 1.12f, 0.94f, 1f),
                ObjectAnimator.ofFloat(avatarView, View.SCALE_Y, 1f, 1.12f, 0.94f, 1f)
            )
            duration = 420
            start()
        }
    }

    /**
     * حركات والتحوّلات الخاصة لكل شخصية فوق التطبيقات:
     * - لوفي (ون بيس): تمدّد مطاطي حر وقفزات Gear 5 الكوميدية
     * - يوجي / سوكونا (جوجوتسو كايسن): وميض أسود وهالة سوكونا 3D
     * - أستا × ليبي (بلاك كلوفر): اندفاعة سريعة وميلان القاطع المضاد للسحر
     */
    private fun playAnimeSignatureMove(packId: String) {
        when (packId) {
            "onepiece-chibi" -> AnimatorSet().apply {
                playTogether(
                    ObjectAnimator.ofFloat(avatarView, View.SCALE_Y, 1f, 0.72f, 1.32f, 0.88f, 1f),
                    ObjectAnimator.ofFloat(avatarView, View.SCALE_X, 1f, 1.24f, 0.82f, 1.12f, 1f),
                    ObjectAnimator.ofFloat(avatarView, View.TRANSLATION_Y, 0f, 6f, -34f, 4f, 0f),
                    ObjectAnimator.ofFloat(avatarView, View.ROTATION_Y, 0f, -18f, 18f, 0f)
                )
                duration = 780
                interpolator = OvershootInterpolator()
                start()
            }
            "jjk-chibi" -> AnimatorSet().apply {
                playTogether(
                    ObjectAnimator.ofFloat(avatarView, View.TRANSLATION_Y, 0f, -22f, -26f, -14f, 0f),
                    ObjectAnimator.ofFloat(avatarView, View.SCALE_X, 1f, 1.12f, 1.15f, 1.06f, 1f),
                    ObjectAnimator.ofFloat(avatarView, View.SCALE_Y, 1f, 1.12f, 1.15f, 1.06f, 1f),
                    ObjectAnimator.ofFloat(avatarView, View.ROTATION_Y, 0f, -24f, 24f, 0f)
                )
                duration = 960
                start()
            }
            "asta-chibi" -> AnimatorSet().apply {
                playTogether(
                    ObjectAnimator.ofFloat(avatarView, View.TRANSLATION_X, 0f, 18f, -26f, 16f, 0f),
                    ObjectAnimator.ofFloat(avatarView, View.ROTATION, 0f, 14f, -18f, 10f, 0f),
                    ObjectAnimator.ofFloat(avatarView, View.ROTATION_Y, 0f, 22f, -22f, 0f),
                    ObjectAnimator.ofFloat(avatarView, View.TRANSLATION_Y, 0f, -14f, -4f, -10f, 0f),
                    ObjectAnimator.ofFloat(avatarView, View.SCALE_X, 1f, 1.16f, 1.12f, 1f)
                )
                duration = 680
                start()
            }
            else -> AnimatorSet().apply {
                playTogether(
                    ObjectAnimator.ofFloat(avatarView, View.ROTATION, 0f, 360f),
                    ObjectAnimator.ofFloat(avatarView, View.TRANSLATION_Y, 0f, -22f, 0f)
                )
                duration = 700
                start()
            }
        }
    }

    private fun playPoseForCharacter(packId: String, pose: ChibiPoseState) {
        resetTransformPivot()
        when (pose) {
            ChibiPoseState.SIGNATURE_MOVE, ChibiPoseState.REMIND -> playAnimeSignatureMove(packId)
            ChibiPoseState.SINGLE_TAP -> when (packId) {
                "jjk-chibi" -> AnimatorSet().apply { // التفاتة واثقة مع هالة يوجي / سوكونا
                    playTogether(
                        ObjectAnimator.ofFloat(avatarView, View.TRANSLATION_Y, 0f, -14f, -10f, 0f),
                        ObjectAnimator.ofFloat(avatarView, View.ROTATION_Y, 0f, -14f, 10f, 0f)
                    )
                    duration = 520; start()
                }
                "asta-chibi" -> AnimatorSet().apply { // قفزة عزيمة مع اهتزاز الصرخة
                    playTogether(
                        ObjectAnimator.ofFloat(avatarView, View.TRANSLATION_Y, 0f, -22f, 2f, 0f),
                        ObjectAnimator.ofFloat(avatarView, View.TRANSLATION_X, 0f, -6f, 6f, -4f, 4f, 0f)
                    )
                    duration = 480; start()
                }
                else -> playChibiHappyJump() // قفزة وتلويح لوفي بالقبعة
            }
            ChibiPoseState.MULTI_TAP -> when (packId) {
                "jjk-chibi" -> AnimatorSet().apply { // تراجع درامي كوميدي للخلف
                    playTogether(
                        ObjectAnimator.ofFloat(avatarView, View.TRANSLATION_X, 0f, -26f, -12f, 0f),
                        ObjectAnimator.ofFloat(avatarView, View.ROTATION, 0f, -16f, 0f)
                    )
                    duration = 620; start()
                }
                "asta-chibi" -> AnimatorSet().apply { // سقوط طريف ثم نهوض سريع بإصرار
                    playTogether(
                        ObjectAnimator.ofFloat(avatarView, View.ROTATION, 0f, -76f, -72f, 8f, 0f),
                        ObjectAnimator.ofFloat(avatarView, View.TRANSLATION_Y, 0f, 14f, 14f, -14f, 0f)
                    )
                    duration = 820; start()
                }
                else -> ObjectAnimator.ofFloat(avatarView, View.ROTATION, 0f, 720f).setDuration(680).start()
            }
            else -> playChibiHappyJump()
        }
    }

    private fun playDizzyOrAngryReaction() {
        serviceScope.launch {
            val prefs = db.dao().observePrefs().firstOrNull() ?: MascotPrefsEntity()
            val pack = getActivePack()
            playPoseForCharacter(pack.id, ChibiPoseState.MULTI_TAP)
            audioManager.playCue(pack.id, AnimeAudioCue.MULTI_TAP, prefs.transformed, prefs.soundEnabled, prefs.soundVolume)
            renderCartoonBubble(
                pack = pack,
                speech = SpeechResult(text = dialogueEngine.generateMultiTapLine(pack))
            )
        }
    }

    private fun playRunawayDodgeAndPeek() {
        val screenWidth = resources.displayMetrics.widthPixels
        val margin = (18 * resources.displayMetrics.density).toInt()
        val targetX = if (avatarParams.x < screenWidth / 2) {
            screenWidth - avatarParams.width - margin
        } else {
            margin
        }
        ValueAnimator.ofInt(avatarParams.x, targetX).apply {
            duration = 420
            addUpdateListener { anim ->
                avatarParams.x = anim.animatedValue as Int
                windowManager.updateViewLayout(avatarView, avatarParams)
            }
            start()
        }
        serviceScope.launch {
            val prefs = db.dao().observePrefs().firstOrNull() ?: MascotPrefsEntity()
            val pack = getActivePack()
            audioManager.playCue(pack.id, AnimeAudioCue.DASH, prefs.transformed, prefs.soundEnabled, prefs.soundVolume)
            renderCartoonBubble(pack = pack, speech = SpeechResult(text = pack.runawayQuote))
        }
    }

    private fun snapToNearestEdge() {
        val screenWidth = resources.displayMetrics.widthPixels
        val margin = (16 * resources.displayMetrics.density).toInt()
        val center = avatarParams.x + avatarParams.width / 2
        val targetX = if (center < screenWidth / 2) margin else screenWidth - avatarParams.width - margin
        ValueAnimator.ofInt(avatarParams.x, targetX).apply {
            duration = 260
            addUpdateListener { anim ->
                avatarParams.x = anim.animatedValue as Int
                windowManager.updateViewLayout(avatarView, avatarParams)
            }
            start()
        }
    }

    private suspend fun getActivePack(): CharacterPackConfig {
        val prefs = db.dao().observePrefs().firstOrNull() ?: MascotPrefsEntity()
        return packLoader.loadAllPacks().find { it.id == prefs.activePackId }
            ?: packLoader.loadAllPacks().first()
    }

    private fun startScreenRoaming() {
        serviceScope.launch {
            while (isActive) {
                delay(4800L)
                val prefs = db.dao().observePrefs().firstOrNull() ?: MascotPrefsEntity()
                if (!prefs.autoRoam || bubbleContainer != null) continue

                val screenW = resources.displayMetrics.widthPixels
                val screenH = resources.displayMetrics.heightPixels
                val maxX = maxOf(24, screenW - avatarParams.width - 24)
                val maxY = maxOf(120, screenH - avatarParams.height - 160)
                val nextX = (avatarParams.x + (-140..140).random()).coerceIn(24, maxX)
                val nextY = (avatarParams.y + (-100..100).random()).coerceIn(120, maxY)

                val dirSign = if (nextX < avatarParams.x) -1f else 1f
                val startX = avatarParams.x
                val startY = avatarParams.y
                ValueAnimator.ofFloat(0f, 1f).apply {
                    duration = 900L
                    addUpdateListener { anim ->
                        val f = anim.animatedValue as Float
                        avatarParams.x = (startX + (nextX - startX) * f).toInt()
                        avatarParams.y = (startY + (nextY - startY) * f).toInt()
                        val arcDepth = kotlin.math.sin(f * Math.PI).toFloat() * 24f
                        apply3DLocomotion(vx = dirSign * 14f, vy = (nextY - startY) * 0.08f, depthPx = arcDepth)
                        runCatching { windowManager.updateViewLayout(avatarView, avatarParams) }
                    }
                    start()
                }
            }
        }
    }

    private fun observePrefsChanges() {
        serviceScope.launch {
            db.dao().observePrefs().collect { prefs ->
                val current = prefs ?: MascotPrefsEntity()
                val heightDp = if (current.minimized) 54 else current.sizeDp
                val heightPx = (heightDp * resources.displayMetrics.density).toInt()
                val widthPx = (heightPx * 0.78f).toInt()
                avatarParams.width = widthPx
                avatarParams.height = heightPx
                avatarView.alpha = current.alpha

                val pack = packLoader.loadAllPacks().find { it.id == current.activePackId }
                val customFile = pack?.let { packLoader.resolveAvatarFile(it) }
                if (customFile != null) {
                    avatarView.setImageBitmap(BitmapFactory.decodeFile(customFile.absolutePath))
                } else {
                    avatarView.setImageResource(resolveBuiltInDrawable(current.activePackId, current.transformed))
                }
                // إعادة ضبط الكاميرا ونقطة الارتكاز لضمان ظهور المجسمات والتحوّلات بدون قص
                avatarView.scaleX = 1f
                avatarView.scaleY = 1f
                resetTransformPivot()
                windowManager.updateViewLayout(avatarView, avatarParams)
            }
        }
    }

    private fun showMascotSpeech(explicitText: String? = null) {
        serviceScope.launch {
            val prefs = db.dao().observePrefs().firstOrNull() ?: MascotPrefsEntity()
            val pack = getActivePack()
            val notes = withContext(Dispatchers.IO) { db.dao().getAllNotesOnce() }
            val tasks = withContext(Dispatchers.IO) { db.dao().getAllTasksOnce() }
            val speech = dialogueEngine.generateLine(pack, prefs.tone, notes, tasks, explicitText, prefs.transformed)
            renderCartoonBubble(pack, speech, quietMode = prefs.quietNotifications)
        }
    }

    private fun renderCartoonBubble(
        pack: CharacterPackConfig,
        speech: SpeechResult,
        quietMode: Boolean = true
    ) {
        removeBubble()
        val density = resources.displayMetrics.density
        val pad = ((if (quietMode) 10 else 14) * density).toInt()

        val container = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(pad, pad, pad, pad)
            background = GradientDrawable().apply {
                cornerRadius = (if (quietMode) 16 else 22) * density
                setColor(Color.parseColor(pack.bubbleBgHex))
                setStroke(((if (quietMode) 1 else 2) * density).toInt(), Color.parseColor(pack.accentHex))
            }
            elevation = 8 * density
        }

        val messageView = TextView(this).apply {
            text = speech.text
            textSize = if (quietMode) 12.5f else 14f
            setTextColor(Color.parseColor(pack.bubbleTextHex))
            maxWidth = ((if (quietMode) 195 else 240) * density).toInt()
        }
        container.addView(messageView)

        if (!quietMode) {
            val actionsRow = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                setPadding(0, (10 * density).toInt(), 0, 0)
            }

            if (speech.linkedTaskId != null || speech.linkedNoteId != null) {
                val doneBtn = Button(this).apply {
                    text = if (speech.linkedTaskId != null) "إنجاز ⭐" else "تمت المراجعة ⭐"
                    textSize = 11f
                    setOnClickListener {
                        serviceScope.launch {
                            val prefs = db.dao().observePrefs().firstOrNull() ?: MascotPrefsEntity()
                            withContext(Dispatchers.IO) {
                                speech.linkedTaskId?.let { db.dao().markTaskCompleted(it) }
                                speech.linkedNoteId?.let { db.dao().markNoteReviewed(it) }
                            }
                            audioManager.playCue(pack.id, AnimeAudioCue.CELEBRATE, prefs.transformed, prefs.soundEnabled, prefs.soundVolume)
                            playChibiHappyJump()
                            renderCartoonBubble(pack, SpeechResult(text = pack.celebrateQuote), quietMode = false)
                        }
                    }
                }
                actionsRow.addView(doneBtn)
            }

            if (speech.linkedTaskId != null) {
                val postponeBtn = Button(this).apply {
                    text = "تأجيل ⏳"
                    textSize = 11f
                    setOnClickListener {
                        serviceScope.launch {
                            val prefs = db.dao().observePrefs().firstOrNull() ?: MascotPrefsEntity()
                            val triggerSukuna = pack.id == "jjk-chibi"
                            withContext(Dispatchers.IO) {
                                db.dao().shiftSingleTaskPeriod(speech.linkedTaskId, TimePeriod.AFTERNOON)
                                if (triggerSukuna) {
                                    db.dao().savePrefs(prefs.copy(transformed = true))
                                }
                            }
                            audioManager.playCue(pack.id, AnimeAudioCue.POSTPONE, triggerSukuna || prefs.transformed, prefs.soundEnabled, prefs.soundVolume)
                            playChibiHappyJump()
                            val msg = if (triggerSukuna) {
                                "هل تظن أنك تستطيع تجاهل هذه الملاحظة؟ تم ترحيلها — وسأراقبك بنفسي!"
                            } else {
                                "تم تأجيل المهمة للفترة القادمة — سأذكرك بها مجدداً!"
                            }
                            renderCartoonBubble(pack, SpeechResult(text = msg), quietMode = false)
                        }
                    }
                }
                actionsRow.addView(postponeBtn)
            }

            if (pack.transformedAvatarFileName != null) {
                val transformBtn = Button(this).apply {
                    text = "تحوّل 🔥"
                    textSize = 11f
                    setOnClickListener {
                        serviceScope.launch {
                            val prefs = db.dao().observePrefs().firstOrNull() ?: MascotPrefsEntity()
                            val nextTransformed = !prefs.transformed
                            withContext(Dispatchers.IO) {
                                db.dao().savePrefs(prefs.copy(transformed = nextTransformed))
                            }
                            audioManager.playCue(
                                pack.id,
                                if (nextTransformed) AnimeAudioCue.TRANSFORM else AnimeAudioCue.REVERT,
                                nextTransformed,
                                prefs.soundEnabled,
                                prefs.soundVolume
                            )
                            playAnimeSignatureMove(pack.id)
                            val notes = withContext(Dispatchers.IO) { db.dao().getAllNotesOnce() }
                            val tasks = withContext(Dispatchers.IO) { db.dao().getAllTasksOnce() }
                            val nextSpeech = dialogueEngine.generateLine(pack, prefs.tone, notes, tasks, transformed = nextTransformed)
                            renderCartoonBubble(pack, nextSpeech, quietMode = false)
                        }
                    }
                }
                actionsRow.addView(transformBtn)
            }

            val nextBtn = Button(this).apply {
                text = "ملاحظة أخرى"
                textSize = 11f
                setOnClickListener {
                    playChibiHappyJump()
                    showMascotSpeech()
                }
            }
            val closeBtn = Button(this).apply {
                text = "إغلاق"
                textSize = 11f
                setOnClickListener { removeBubble() }
            }
            actionsRow.addView(nextBtn)
            actionsRow.addView(closeBtn)
            container.addView(actionsRow)
        } else {
            container.setOnClickListener {
                renderCartoonBubble(pack, speech, quietMode = false)
            }
        }

        val screenWidth = resources.displayMetrics.widthPixels
        val placeLeft = avatarParams.x > screenWidth / 2
        val bubbleW = if (quietMode) 205 else 250
        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = if (placeLeft) maxOf(16, avatarParams.x - (bubbleW * density).toInt()) else avatarParams.x + avatarParams.width + 10
            y = maxOf(60, avatarParams.y - 12)
        }

        bubbleContainer = container
        windowManager.addView(container, params)
        mainHandler.removeCallbacks(hideBubbleRunnable)
        mainHandler.postDelayed(hideBubbleRunnable, if (quietMode) 4500L else 7500L)
    }

    private fun removeBubble() {
        mainHandler.removeCallbacks(hideBubbleRunnable)
        bubbleContainer?.let {
            runCatching { windowManager.removeView(it) }
            bubbleContainer = null
        }
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "رفيق اليوم التشيبي (صامت)",
                NotificationManager.IMPORTANCE_MIN
            ).apply {
                setShowBadge(false)
                enableVibration(false)
                setSound(null, null)
            }
            getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
        }
    }

    private fun buildPersistentNotification(): Notification {
        val openAppIntent = PendingIntent.getActivity(
            this, 0, Intent(this, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE
        )
        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("رفيق اليوم 3D نشط بهدوء")
            .setContentText("شخصية صغيرة غير مزعجة · يعمل محلياً")
            .setSmallIcon(R.mipmap.ic_launcher)
            .setPriority(NotificationCompat.PRIORITY_MIN)
            .setSilent(true)
            .setContentIntent(openAppIntent)
            .build()
    }

    override fun onDestroy() {
        removeBubble()
        audioManager.release()
        runCatching { windowManager.removeView(avatarView) }
        serviceScope.cancel()
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null
}`,
  },
  {
    id: 'backup-manager',
    fileName: 'BackupManager.kt',
    relativePath: 'app/src/main/java/com/daymate/offline/data/backup/BackupManager.kt',
    layer: 'data',
    summary: 'التصدير والاستيراد اليدوي لملفات JSON عبر الهاتف دون خوادم أو حسابات.',
    code: `package com.daymate.offline.data.backup

import android.content.Context
import android.net.Uri
import com.daymate.offline.data.local.DayMateDao
import com.daymate.offline.data.local.NoteEntity
import com.daymate.offline.data.local.TaskEntity
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json

@Serializable
data class DayMateBackupPayload(
    val app: String = "DayMate",
    val version: Int = 1,
    val exportedAtMillis: Long = System.currentTimeMillis(),
    val tasks: List<TaskEntity>,
    val notes: List<NoteEntity>
)

class BackupManager(private val context: Context, private val dao: DayMateDao) {
    private val json = Json { prettyPrint = true; ignoreUnknownKeys = true }

    suspend fun exportToUri(uri: Uri) {
        val payload = DayMateBackupPayload(
            tasks = dao.getAllTasksOnce(),
            notes = dao.getAllNotesOnce()
        )
        context.contentResolver.openOutputStream(uri)?.use { out ->
            out.write(json.encodeToString(payload).toByteArray(Charsets.UTF_8))
        }
    }

    suspend fun importFromUri(uri: Uri): Int {
        val raw = context.contentResolver.openInputStream(uri)
            ?.bufferedReader(Charsets.UTF_8)
            ?.use { it.readText() } ?: return 0

        val payload = json.decodeFromString<DayMateBackupPayload>(raw)
        payload.tasks.forEach { dao.upsertTask(it) }
        payload.notes.forEach { dao.upsertNote(it) }
        return payload.tasks.size + payload.notes.size
    }
}`,
  },
  {
    id: 'viewmodel-ui',
    fileName: 'DayMateViewModel.kt',
    relativePath: 'app/src/main/java/com/daymate/offline/ui/DayMateViewModel.kt',
    layer: 'ui',
    summary: 'ViewModel بنمط MVVM لإدارة الفترات المرنة والملاحظات السريعة وتبديل شخصيات التشيبي بضغطة واحدة.',
    code: `package com.daymate.offline.ui

import android.app.Application
import android.net.Uri
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.daymate.offline.data.backup.BackupManager
import com.daymate.offline.data.local.*
import com.daymate.offline.domain.pack.CharacterPackConfig
import com.daymate.offline.domain.pack.CharacterPackLoader
import com.daymate.offline.overlay.OverlayPermissionHelper
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import java.util.UUID

class DayMateViewModel(app: Application) : AndroidViewModel(app) {
    private val db = DayMateDatabase.getInstance(app)
    private val dao = db.dao()
    private val packLoader = CharacterPackLoader(app)
    private val backupManager = BackupManager(app, dao)

    val tasks: StateFlow<List<TaskEntity>> = dao.observeTasks()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val notes: StateFlow<List<NoteEntity>> = dao.observeNotes()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val prefs: StateFlow<MascotPrefsEntity> = dao.observePrefs()
        .map { it ?: MascotPrefsEntity() }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), MascotPrefsEntity())

    private val _packs = MutableStateFlow(packLoader.loadAllPacks())
    val packs: StateFlow<List<CharacterPackConfig>> = _packs.asStateFlow()

    fun addTask(title: String, period: TimePeriod) = viewModelScope.launch {
        if (title.isBlank()) return@launch
        dao.upsertTask(TaskEntity(id = UUID.randomUUID().toString(), title = title.trim(), period = period))
    }

    fun toggleTask(task: TaskEntity) = viewModelScope.launch {
        dao.upsertTask(task.copy(completed = !task.completed))
    }

    fun adaptScheduleLateDay() = viewModelScope.launch {
        dao.shiftUnfinishedPeriod(TimePeriod.MORNING, TimePeriod.AFTERNOON)
    }

    fun addQuickNote(content: String, detail: String, category: NoteCategory) = viewModelScope.launch {
        if (content.isBlank()) return@launch
        dao.upsertNote(
            NoteEntity(
                id = UUID.randomUUID().toString(),
                content = content.trim(),
                detail = detail.trim(),
                category = category
            )
        )
    }

    fun selectCharacterPack(packId: String) = viewModelScope.launch {
        dao.savePrefs(prefs.value.copy(activePackId = packId, transformed = false))
    }

    fun toggleTransformation() = viewModelScope.launch {
        dao.savePrefs(prefs.value.copy(transformed = !prefs.value.transformed))
    }

    fun updateMascotStyle(tone: DialogueTone, sizeDp: Int, alpha: Float, minimized: Boolean) = viewModelScope.launch {
        dao.savePrefs(prefs.value.copy(tone = tone, sizeDp = sizeDp, alpha = alpha, minimized = minimized))
    }

    fun updateAudioPrefs(enabled: Boolean, volume: Float) = viewModelScope.launch {
        dao.savePrefs(prefs.value.copy(soundEnabled = enabled, soundVolume = volume))
    }

    fun toggleOverlay(enabled: Boolean) = viewModelScope.launch {
        val ctx = getApplication<Application>()
        dao.savePrefs(prefs.value.copy(overlayEnabled = enabled))
        if (enabled && OverlayPermissionHelper.canDrawOverlays(ctx)) {
            OverlayPermissionHelper.startFloatingMascot(ctx)
        } else {
            OverlayPermissionHelper.stopFloatingMascot(ctx)
        }
    }

    fun exportBackup(uri: Uri) = viewModelScope.launch { backupManager.exportToUri(uri) }
    fun importBackup(uri: Uri) = viewModelScope.launch { backupManager.importFromUri(uri) }
}`,
  },
];
