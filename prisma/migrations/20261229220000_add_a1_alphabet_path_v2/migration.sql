-- Rollback is safe only before any user is pinned to v2 or has progress for a1-alphabet.
-- In that case, delete the v2 UserPathProgress rows, then its placements, units, modules,
-- PathVersion, and finally a1-alphabet. Never delete or rewrite v1 or existing lesson progress.

INSERT INTO "Lesson" ("id", "level", "order", "titleFa", "titlePrs", "titleTr", "dialogues", "grammarNotes", "exercises")
VALUES (
    'a1-alphabet',
    'A1',
    6,
    'الفبای ترکی و راهنمای تلفظ',
    'الفبای ترکی و راهنمای تلفظ',
    'Türk Alfabesi ve Telaffuz',
    $json$[
      {"trFormal":"A a · a · Araba","fa":"مانند «آ» در کلمه «آب» تلفظ می‌شود. مثال: Araba — موتر / ماشین","en":"An open back vowel, similar to the “a” in father. Example: Araba — Car"},
      {"trFormal":"B b · be · Bebek","fa":"مانند «ب» در فارسی تلفظ می‌شود. مثال: Bebek — نوزاد","en":"Pronounced like “b” in book. Example: Bebek — Baby"},
      {"trFormal":"C c · ce · Cam","fa":"برخلاف انگلیسی، همیشه مانند «ج» خوانده می‌شود. مثال: Cam — شیشه","en":"Unlike English, it is always like “j” in jam. Example: Cam — Glass"},
      {"trFormal":"Ç ç · çe · Çay","fa":"دقیقاً مانند حرف «چ» تلفظ می‌شود. مثال: Çay — چای","en":"Pronounced like “ch” in church. Example: Çay — Tea"},
      {"trFormal":"D d · de · Ders","fa":"مانند «د» در فارسی تلفظ می‌شود. مثال: Ders — درس","en":"Pronounced like “d” in day. Example: Ders — Lesson"},
      {"trFormal":"E e · e · Ev","fa":"مانند «اِ» در ابتدای کلمه «اِمروز» تلفظ می‌شود. مثال: Ev — خانه","en":"A front vowel, similar to the “e” in bed. Example: Ev — House"},
      {"trFormal":"F f · fe · Fare","fa":"مانند «ف» در فارسی تلفظ می‌شود. مثال: Fare — موش","en":"Pronounced like “f” in fish. Example: Fare — Mouse"},
      {"trFormal":"G g · ge · Gün","fa":"همیشه مانند «گ» در فارسی تلفظ می‌شود. مثال: Gün — روز","en":"Pronounced like the hard “g” in go. Example: Gün — Day"},
      {"trFormal":"Ğ ğ · yumuşak ge · Yağmur","fa":"«گ» نرم معمولاً صدای مستقل ندارد و واکه‌ی پیشین را می‌کشد. مثال: Yağmur — باران (تقریباً: یامور)","en":"Soft G usually has no separate sound and lengthens the preceding vowel. Example: Yağmur — Rain"},
      {"trFormal":"H h · he · Hava","fa":"با جریان ملایم هوا، مانند «ه» در فارسی تلفظ می‌شود. مثال: Hava — هوا","en":"A light, breathy “h” sound. Example: Hava — Air / weather"},
      {"trFormal":"I ı · ı · Işık","fa":"بدون نقطه است؛ صدایی از بخش پشتی دهان با لب‌های غیرگرد. مثال: Işık — روشنی / چراغ","en":"Dotless ı is a back, unrounded vowel. Keep the lips relaxed. Example: Işık — Light"},
      {"trFormal":"İ i · i · İsim","fa":"با نقطه است (حتی در حالت بزرگ İ) و مانند «ای» تلفظ می‌شود. مثال: İsim — اسم / نام","en":"Dotted İ/i is pronounced like “ee” in see, including in uppercase. Example: İsim — Name"},
      {"trFormal":"J j · je · Jilet","fa":"مانند صدای «ژ» در واژه‌ی «ژاکت» تلفظ می‌شود. مثال: Jilet — تیغ","en":"Pronounced like “s” in measure or “j” in French jour. Example: Jilet — Razor"},
      {"trFormal":"K k · ke · Kedi","fa":"مانند «ک» در فارسی تلفظ می‌شود. مثال: Kedi — گربه","en":"Pronounced like “k” in kite. Example: Kedi — Cat"},
      {"trFormal":"L l · le · Lale","fa":"مانند «ل» در فارسی تلفظ می‌شود. مثال: Lale — لاله","en":"Pronounced like “l” in lamp. Example: Lale — Tulip"},
      {"trFormal":"M m · me · Masa","fa":"مانند «م» در فارسی تلفظ می‌شود. مثال: Masa — میز","en":"Pronounced like “m” in moon. Example: Masa — Table"},
      {"trFormal":"N n · ne · Nar","fa":"مانند «ن» در فارسی تلفظ می‌شود. مثال: Nar — انار","en":"Pronounced like “n” in name. Example: Nar — Pomegranate"},
      {"trFormal":"O o · o · Okul","fa":"مانند «اُ» باز در کلمه «اُردک» تلفظ می‌شود. مثال: Okul — مکتب / مدرسه","en":"A rounded back vowel, similar to the “o” in more. Example: Okul — School"},
      {"trFormal":"Ö ö · ö · Öğrenci","fa":"لب‌ها را گرد کنید، اما صدای «اِ» بدهید. مثال: Öğrenci — متعلم / دانش‌آموز","en":"Round your lips as for “o”, then make a front “e” vowel. Example: Öğrenci — Student"},
      {"trFormal":"P p · pe · Para","fa":"مانند «پ» در فارسی تلفظ می‌شود. مثال: Para — پول","en":"Pronounced like “p” in pen. Example: Para — Money"},
      {"trFormal":"R r · re · Renk","fa":"با ضربه‌ی کوتاه نوک زبان به سقف دهان ادا می‌شود. مثال: Renk — رنگ","en":"A short tap or light roll of the tongue. Example: Renk — Color"},
      {"trFormal":"S s · se · Su","fa":"همیشه مانند «س» در فارسی تلفظ می‌شود. مثال: Su — آب","en":"Always pronounced like “s” in sun. Example: Su — Water"},
      {"trFormal":"Ş ş · şe · Şeker","fa":"دقیقاً مانند حرف «ش» تلفظ می‌شود. مثال: Şeker — شکر / قند","en":"Pronounced like “sh” in shoe. Example: Şeker — Sugar"},
      {"trFormal":"T t · te · Türk","fa":"مانند «ت» در فارسی تلفظ می‌شود. مثال: Türk — ترک","en":"Pronounced like “t” in tea. Example: Türk — Turkish"},
      {"trFormal":"U u · u · Uçak","fa":"مانند «او» کشیده در کلمه «دود» تلفظ می‌شود. مثال: Uçak — طیاره / هواپیما","en":"A close rounded vowel, similar to “oo” in boot. Example: Uçak — Airplane"},
      {"trFormal":"Ü ü · ü · Üzüm","fa":"لب‌ها را غنچه کنید، اما صدای «ای» بدهید. مثال: Üzüm — انگور","en":"Round your lips as for “oo”, then make a front “ee” vowel. Example: Üzüm — Grape"},
      {"trFormal":"V v · ve · Vazo","fa":"مانند «و» در فارسی تلفظ می‌شود. مثال: Vazo — گلدان","en":"Pronounced like “v” in very. Example: Vazo — Vase"},
      {"trFormal":"Y y · ye · Yol","fa":"مانند «ی» در فارسی تلفظ می‌شود. مثال: Yol — راه","en":"Pronounced like “y” in yes. Example: Yol — Road"},
      {"trFormal":"Z z · ze · Zaman","fa":"مانند «ز» در فارسی تلفظ می‌شود. مثال: Zaman — زمان","en":"Pronounced like “z” in zebra. Example: Zaman — Time"}
    ]$json$::jsonb,
    $json${"titleFa":"الفبای ترکی استانبولی: ۲۹ حرف","descriptionFa":"الفبای ترکی ۲۹ حرف دارد. واکه‌های ضخیم با رنگ آبی و واکه‌های ظریف با رنگ نارنجی مشخص شده‌اند. به تفاوت I بدون نقطه و İ نقطه‌دار توجه کنید؛ هر دو حرف جداگانه‌ای هستند.","titleEn":"The Turkish alphabet: 29 letters","descriptionEn":"Turkish uses 29 letters. The vowels are A, E, I, İ, O, Ö, U, and Ü. Dotless I (ı) and dotted İ (i) are distinct letters."}$json$::jsonb,
    $json$[
      {"id":"a1-alphabet-ex1","type":"multiple_choice","instructionFa":"به جایگاه نقطه دقت کنید.","instructionEn":"Pay attention to the dot.","promptFa":"کدام حرف بزرگ، شکل نقطه‌دار واکهٔ i است؟","promptEn":"Which uppercase letter is the dotted form of the vowel i?","options":[{"text":"I","isCorrect":false},{"text":"İ","isCorrect":true}],"explanationFa":"حرف بزرگ İ نقطه‌دار است؛ I بزرگ بدون نقطه با ı کوچک متناظر است.","explanationEn":"Uppercase İ is dotted; uppercase I is the dotless counterpart of lowercase ı."},
      {"id":"a1-alphabet-ex2","type":"multiple_choice","instructionFa":"صدای آغازین واژه را با حرف ترکی تطبیق دهید.","instructionEn":"Match the first sound of the word to its Turkish letter.","promptFa":"کدام حرف در Çay مانند «چ» تلفظ می‌شود؟","promptEn":"Which letter in Çay is pronounced like “ch” in “church”?","options":[{"text":"C","isCorrect":false},{"text":"Ç","isCorrect":true},{"text":"Ş","isCorrect":false}],"explanationFa":"Ç مانند «چ» و C مانند «ج» تلفظ می‌شود.","explanationEn":"Ç sounds like “ch”; C sounds like “j” in “jam”."},
      {"id":"a1-alphabet-ex3","type":"multiple_choice","instructionFa":"حرف نرم ترکی را پیدا کنید.","instructionEn":"Identify the Turkish soft-g letter.","promptFa":"کدام حرف معمولاً صدای مستقل ندارد و واکهٔ پیشین را می‌کشد؟","promptEn":"Which letter usually has no separate sound and lengthens the preceding vowel?","options":[{"text":"G","isCorrect":false},{"text":"Ğ","isCorrect":true},{"text":"J","isCorrect":false}],"explanationFa":"Ğ یا yumuşak ge معمولاً واکهٔ پیشین را می‌کشد یا میان واکه‌ها پیوند ایجاد می‌کند.","explanationEn":"Ğ (yumuşak ge) usually lengthens the preceding vowel or creates a glide between vowels."}
    ]$json$::jsonb
)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "PathVersion" ("id", "pathId", "version", "status", "publishedAt")
VALUES ('path-a1-standard-v2', 'path-a1-standard', 2, 'DRAFT', NULL)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "LearningModule" ("id", "pathVersionId", "slug", "position", "titleFa", "titlePrs", "titleEn", "titleTr")
VALUES (
    'module-a1-v2-foundations', 'path-a1-standard-v2', 'foundations', 1,
    'الفبا و تلفظ', 'الفبا و تلفظ', 'Alphabet and pronunciation', 'Alfabe ve telaffuz'
)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "LearningModule" ("id", "pathVersionId", "slug", "position", "titleFa", "titlePrs", "titleEn", "titleTr")
SELECT
    'module-a1-v2-' || "slug", 'path-a1-standard-v2', "slug", "position" + 1,
    "titleFa", "titlePrs", "titleEn", "titleTr"
FROM "LearningModule"
WHERE "pathVersionId" = 'path-a1-standard-v1'
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "LearningUnit" ("id", "moduleId", "slug", "position", "titleFa", "titlePrs", "titleEn", "titleTr")
VALUES (
    'unit-a1-v2-alphabet', 'module-a1-v2-foundations', 'alphabet', 1,
    'حروف و صداها', 'حروف و صداها', 'Letters and sounds', 'Harfler ve sesler'
)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "LearningUnit" ("id", "moduleId", "slug", "position", "titleFa", "titlePrs", "titleEn", "titleTr")
SELECT
    'unit-a1-v2-' || unit."slug", 'module-a1-v2-' || module."slug", unit."slug", unit."position",
    unit."titleFa", unit."titlePrs", unit."titleEn", unit."titleTr"
FROM "LearningUnit" AS unit
JOIN "LearningModule" AS module ON module."id" = unit."moduleId"
WHERE module."pathVersionId" = 'path-a1-standard-v1'
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "LessonPlacement" ("id", "unitId", "lessonId", "position", "isRequired")
VALUES ('placement-a1-v2-alphabet', 'unit-a1-v2-alphabet', 'a1-alphabet', 1, true)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "LessonPlacement" ("id", "unitId", "lessonId", "position", "isRequired")
SELECT
    'placement-a1-v2-' || placement."lessonId",
    'unit-a1-v2-' || unit."slug",
    placement."lessonId",
    placement."position",
    placement."isRequired"
FROM "LessonPlacement" AS placement
JOIN "LearningUnit" AS unit ON unit."id" = placement."unitId"
JOIN "LearningModule" AS module ON module."id" = unit."moduleId"
WHERE module."pathVersionId" = 'path-a1-standard-v1'
ON CONFLICT ("id") DO NOTHING;

UPDATE "PathVersion"
SET "status" = 'PUBLISHED', "publishedAt" = CURRENT_TIMESTAMP
WHERE "id" = 'path-a1-standard-v2' AND "status" = 'DRAFT'
  AND EXISTS (
    SELECT 1
    FROM "LessonPlacement" AS placement
    JOIN "LearningUnit" AS unit ON unit."id" = placement."unitId"
    JOIN "LearningModule" AS module ON module."id" = unit."moduleId"
    WHERE module."pathVersionId" = 'path-a1-standard-v2'
      AND placement."lessonId" = 'a1-alphabet'
      AND placement."isRequired" = true
  )
  AND (
    SELECT COUNT(*)
    FROM "LessonPlacement" AS placement
    JOIN "LearningUnit" AS unit ON unit."id" = placement."unitId"
    JOIN "LearningModule" AS module ON module."id" = unit."moduleId"
    WHERE module."pathVersionId" = 'path-a1-standard-v2'
      AND placement."isRequired" = true
  ) = 6;
