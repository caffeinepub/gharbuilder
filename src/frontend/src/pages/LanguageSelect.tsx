import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { type Language, useLanguage } from "../contexts/LanguageContext";

const ALL_LANGUAGES: Language[] = [
  { code: "en", name: "English", nativeName: "English" },
  { code: "es", name: "Spanish", nativeName: "Español" },
  { code: "fr", name: "French", nativeName: "Français" },
  { code: "de", name: "German", nativeName: "Deutsch" },
  { code: "pt", name: "Portuguese", nativeName: "Português" },
  { code: "ru", name: "Russian", nativeName: "Русский" },
  { code: "zh-CN", name: "Chinese (Simplified)", nativeName: "简体中文" },
  { code: "zh-TW", name: "Chinese (Traditional)", nativeName: "繁體中文" },
  { code: "ja", name: "Japanese", nativeName: "日本語" },
  { code: "ko", name: "Korean", nativeName: "한국어" },
  { code: "ar", name: "Arabic", nativeName: "العربية" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা" },
  { code: "ur", name: "Urdu", nativeName: "اردو" },
  { code: "tr", name: "Turkish", nativeName: "Türkçe" },
  { code: "it", name: "Italian", nativeName: "Italiano" },
  { code: "nl", name: "Dutch", nativeName: "Nederlands" },
  { code: "pl", name: "Polish", nativeName: "Polski" },
  { code: "sv", name: "Swedish", nativeName: "Svenska" },
  { code: "no", name: "Norwegian", nativeName: "Norsk" },
  { code: "da", name: "Danish", nativeName: "Dansk" },
  { code: "fi", name: "Finnish", nativeName: "Suomi" },
  { code: "el", name: "Greek", nativeName: "Ελληνικά" },
  { code: "cs", name: "Czech", nativeName: "Čeština" },
  { code: "sk", name: "Slovak", nativeName: "Slovenčina" },
  { code: "hu", name: "Hungarian", nativeName: "Magyar" },
  { code: "ro", name: "Romanian", nativeName: "Română" },
  { code: "bg", name: "Bulgarian", nativeName: "Български" },
  { code: "hr", name: "Croatian", nativeName: "Hrvatski" },
  { code: "sr", name: "Serbian", nativeName: "Српски" },
  { code: "sl", name: "Slovenian", nativeName: "Slovenščina" },
  { code: "lt", name: "Lithuanian", nativeName: "Lietuvių" },
  { code: "lv", name: "Latvian", nativeName: "Latviešu" },
  { code: "et", name: "Estonian", nativeName: "Eesti" },
  { code: "uk", name: "Ukrainian", nativeName: "Українська" },
  { code: "be", name: "Belarusian", nativeName: "Беларуская" },
  { code: "ka", name: "Georgian", nativeName: "ქართული" },
  { code: "hy", name: "Armenian", nativeName: "Հայերեն" },
  { code: "az", name: "Azerbaijani", nativeName: "Azərbaycan" },
  { code: "kk", name: "Kazakh", nativeName: "Қазақша" },
  { code: "uz", name: "Uzbek", nativeName: "Oʻzbekcha" },
  { code: "ky", name: "Kyrgyz", nativeName: "Кыргызча" },
  { code: "tg", name: "Tajik", nativeName: "Тоҷикӣ" },
  { code: "tk", name: "Turkmen", nativeName: "Türkmen" },
  { code: "mn", name: "Mongolian", nativeName: "Монгол" },
  { code: "bo", name: "Tibetan", nativeName: "བོད་སྐད་" },
  { code: "ne", name: "Nepali", nativeName: "नेपाली" },
  { code: "si", name: "Sinhala", nativeName: "සිංහල" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்" },
  { code: "te", name: "Telugu", nativeName: "తెలుగు" },
  { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ" },
  { code: "ml", name: "Malayalam", nativeName: "മലയാളം" },
  { code: "mr", name: "Marathi", nativeName: "मराठी" },
  { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી" },
  { code: "pa", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ" },
  { code: "or", name: "Odia", nativeName: "ଓଡ଼ିଆ" },
  { code: "as", name: "Assamese", nativeName: "অসমীয়া" },
  { code: "mai", name: "Maithili", nativeName: "मैथिली" },
  { code: "sat", name: "Santali", nativeName: "ᱥᱟᱱᱛᱟᱲᱤ" },
  { code: "fa", name: "Persian (Farsi)", nativeName: "فارسی" },
  { code: "ps", name: "Pashto", nativeName: "پښتو" },
  { code: "ku", name: "Kurdish", nativeName: "Kurdî" },
  { code: "ckb", name: "Sorani", nativeName: "سۆرانی" },
  { code: "he", name: "Hebrew", nativeName: "עברית" },
  { code: "mt", name: "Maltese", nativeName: "Malti" },
  { code: "eu", name: "Basque", nativeName: "Euskara" },
  { code: "ca", name: "Catalan", nativeName: "Català" },
  { code: "gl", name: "Galician", nativeName: "Galego" },
  { code: "cy", name: "Welsh", nativeName: "Cymraeg" },
  { code: "ga", name: "Irish", nativeName: "Gaeilge" },
  { code: "gd", name: "Scottish Gaelic", nativeName: "Gàidhlig" },
  { code: "br", name: "Breton", nativeName: "Brezhoneg" },
  { code: "af", name: "Afrikaans", nativeName: "Afrikaans" },
  { code: "sw", name: "Swahili", nativeName: "Kiswahili" },
  { code: "am", name: "Amharic", nativeName: "አማርኛ" },
  { code: "ha", name: "Hausa", nativeName: "Hausa" },
  { code: "yo", name: "Yoruba", nativeName: "Yorùbá" },
  { code: "ig", name: "Igbo", nativeName: "Igbo" },
  { code: "zu", name: "Zulu", nativeName: "isiZulu" },
  { code: "xh", name: "Xhosa", nativeName: "isiXhosa" },
  { code: "so", name: "Somali", nativeName: "Soomaali" },
  { code: "ti", name: "Tigrinya", nativeName: "ትግርኛ" },
  { code: "om", name: "Oromo", nativeName: "Oromoo" },
  { code: "mg", name: "Malagasy", nativeName: "Malagasy" },
  { code: "rw", name: "Kinyarwanda", nativeName: "Kinyarwanda" },
  { code: "sn", name: "Shona", nativeName: "chiShona" },
  { code: "st", name: "Sesotho", nativeName: "Sesotho" },
  { code: "tn", name: "Setswana", nativeName: "Setswana" },
  { code: "id", name: "Indonesian", nativeName: "Bahasa Indonesia" },
  { code: "ms", name: "Malay", nativeName: "Bahasa Melayu" },
  { code: "fil", name: "Filipino (Tagalog)", nativeName: "Filipino" },
  { code: "jv", name: "Javanese", nativeName: "Basa Jawa" },
  { code: "su", name: "Sundanese", nativeName: "Basa Sunda" },
  { code: "ceb", name: "Cebuano", nativeName: "Cebuano" },
  { code: "vi", name: "Vietnamese", nativeName: "Tiếng Việt" },
  { code: "th", name: "Thai", nativeName: "ภาษาไทย" },
  { code: "lo", name: "Lao", nativeName: "ພາສາລາວ" },
  { code: "km", name: "Khmer", nativeName: "ភាសាខ្មែរ" },
  { code: "my", name: "Burmese", nativeName: "မြန်မာဘာသာ" },
  { code: "dz", name: "Dzongkha", nativeName: "རྫོང་ཁ" },
  { code: "fj", name: "Fijian", nativeName: "Vosa Vakaviti" },
  { code: "sm", name: "Samoan", nativeName: "Gagana Samoa" },
  { code: "to", name: "Tongan", nativeName: "Lea Faka-Tonga" },
  { code: "haw", name: "Hawaiian", nativeName: "ʻŌlelo Hawaiʻi" },
  { code: "mi", name: "Māori", nativeName: "Te Reo Māori" },
  { code: "tpi", name: "Tok Pisin", nativeName: "Tok Pisin" },
  { code: "ht", name: "Haitian Creole", nativeName: "Kreyòl Ayisyen" },
];

const POPULAR_CODES = [
  "en",
  "es",
  "fr",
  "hi",
  "ar",
  "zh-CN",
  "pt",
  "ru",
  "de",
  "ja",
  "ko",
  "bn",
];

export default function LanguageSelect() {
  const { language, setLanguage } = useLanguage();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const filtered = search.trim()
    ? ALL_LANGUAGES.filter(
        (l) =>
          l.name.toLowerCase().includes(search.toLowerCase()) ||
          l.nativeName.toLowerCase().includes(search.toLowerCase()) ||
          l.code.toLowerCase().includes(search.toLowerCase()),
      )
    : ALL_LANGUAGES;

  const popular = ALL_LANGUAGES.filter((l) => POPULAR_CODES.includes(l.code));
  const showPopular = !search.trim();

  const handleSelect = (lang: Language) => {
    setLanguage(lang);
    navigate({ to: "/" });
  };

  return (
    <div
      className="min-h-screen bg-[#080810] flex flex-col"
      style={{
        backgroundImage:
          "radial-gradient(ellipse at 20% 20%, oklch(0.25 0.08 290 / 0.3) 0%, transparent 60%), radial-gradient(ellipse at 80% 80%, oklch(0.2 0.06 300 / 0.2) 0%, transparent 60%)",
      }}
    >
      {/* Header */}
      <div className="flex flex-col items-center pt-12 pb-6 px-4">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-3 mb-6"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-purple-900 flex items-center justify-center shadow-lg shadow-purple-900/50">
            <span className="text-white font-bold text-lg">G</span>
          </div>
          <span className="text-2xl font-bold text-white tracking-tight">
            GharBuilder
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            Select Your Language
          </h1>
          <p className="text-purple-300/70 text-sm md:text-base">
            Choose the language you want to use · 100+ languages supported
          </p>
        </motion.div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="relative w-full max-w-md"
          data-ocid="language.search_input"
        >
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-400" />
          <Input
            placeholder="Search languages..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-purple-300/40 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-xl h-12"
          />
        </motion.div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 pb-16 max-w-6xl mx-auto w-full">
        {showPopular && (
          <motion.section
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="mb-8"
          >
            <h2 className="text-xs uppercase tracking-widest text-purple-400/60 font-semibold mb-3">
              Popular Languages
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {popular.map((lang, i) => (
                <LanguageCard
                  key={lang.code}
                  lang={lang}
                  isSelected={language.code === lang.code}
                  onSelect={handleSelect}
                  delay={0.05 * i}
                />
              ))}
            </div>
          </motion.section>
        )}

        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: showPopular ? 0.4 : 0.3 }}
        >
          {showPopular && (
            <h2 className="text-xs uppercase tracking-widest text-purple-400/60 font-semibold mb-3">
              All Languages ({ALL_LANGUAGES.length})
            </h2>
          )}
          {filtered.length === 0 ? (
            <div
              className="text-center py-16 text-purple-300/40"
              data-ocid="language.empty_state"
            >
              <p className="text-lg">No languages found</p>
              <p className="text-sm mt-1">Try a different search term</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {filtered.map((lang, i) => (
                <LanguageCard
                  key={lang.code}
                  lang={lang}
                  isSelected={language.code === lang.code}
                  onSelect={handleSelect}
                  delay={Math.min(0.02 * i, 0.3)}
                />
              ))}
            </div>
          )}
        </motion.section>
      </div>

      {/* Footer */}
      <div className="text-center py-4 text-purple-300/30 text-xs">
        <span className="italic text-purple-400/50">Created by Lavhi</span>
        {" · "}© {new Date().getFullYear()}{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-purple-400 transition-colors"
        >
          Built with love using caffeine.ai
        </a>
      </div>
    </div>
  );
}

function LanguageCard({
  lang,
  isSelected,
  onSelect,
  delay,
}: {
  lang: Language;
  isSelected: boolean;
  onSelect: (lang: Language) => void;
  delay: number;
}) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => onSelect(lang)}
      data-ocid="language.item.1"
      className={[
        "relative flex flex-col items-start p-3 rounded-xl border text-left transition-all duration-200 cursor-pointer group",
        isSelected
          ? "bg-purple-900/40 border-purple-500 shadow-lg shadow-purple-900/50"
          : "bg-white/[0.03] border-white/10 hover:bg-purple-900/20 hover:border-purple-500/60 hover:shadow-md hover:shadow-purple-900/30",
      ].join(" ")}
    >
      {isSelected && (
        <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-purple-400 shadow shadow-purple-400/50" />
      )}
      <span className="text-white font-semibold text-sm leading-tight mb-1 line-clamp-1">
        {lang.nativeName}
      </span>
      <span className="text-purple-300/50 text-xs leading-tight line-clamp-1">
        {lang.name}
      </span>
      <Badge
        variant="outline"
        className="mt-2 text-[10px] px-1.5 py-0 border-purple-500/30 text-purple-400/60 bg-purple-900/20"
      >
        {lang.code}
      </Badge>
    </motion.button>
  );
}
