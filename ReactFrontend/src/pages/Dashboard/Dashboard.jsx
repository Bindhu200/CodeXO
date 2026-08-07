import { useEffect, useRef, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
    BookOpen, CheckCircle, Clock, History, Search, Trophy, User, Award, 
    Layers, LogOut, Gauge, Cpu, Activity, BarChart3, ShieldAlert, 
    ChevronRight, Sliders, Zap, Hash, Sparkles, CheckCircle2, Lock, 
    ArrowUpDown, ArrowUp, ArrowDown, X, RefreshCw, Eye, EyeOff, 
    Inbox, AlertTriangle, Medal, RotateCcw, Printer, Check, FileText, 
    ExternalLink, Code2, HardDrive, Flame, Target, Terminal, 
    Play, Maximize2, Minimize2, Filter, Calendar, Mail, 
    Phone, GraduationCap, Github, Linkedin, Globe, Tags, 
    KeyRound, IdCard, ShieldCheck, Swords, Plus, Copy,
    ChevronLeft, CheckSquare, Square, FolderPlus, 
    Trash2, Coffee, FileCode2, Braces, Languages, Send, Users, ClipboardList,
    LifeBuoy, MessageSquare, HelpCircle, Book, Camera, Building2, TrendingUp
} from "lucide-react";

import API from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import ChatBot from "../../components/ChatBot/ChatBot"; 
import "./Dashboard.css";

function useCountUp(target, duration = 700) {
    const [value, setValue] = useState(0);
    const frameRef = useRef(null);

    useEffect(() => {
        const numericTarget = typeof target === "number" && !Number.isNaN(target) ? target : 0;
        const startValue = value;
        const startTime = performance.now();

        function step(now) {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setValue(Math.round(startValue + (numericTarget - startValue) * eased));
            if (progress < 1) frameRef.current = requestAnimationFrame(step);
        }

        frameRef.current = requestAnimationFrame(step);
        return () => frameRef.current && cancelAnimationFrame(frameRef.current);
    }, [target, duration]);

    return value;
}

const BOILERPLATES = {
    JAVA: `public class Solution {\n    public static void main(String[] args) {\n        System.out.println("Hello, CodeXO Playground!");\n    }\n}`,
    PYTHON: `def main():\n    print("Hello, CodeXO Playground!")\n\nif __name__ == "__main__":\n    main()`,
    CPP: `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, CodeXO Playground!" << endl;\n    return 0;\n}`,
    JAVASCRIPT: `function main() {\n    console.log("Hello, CodeXO Playground!");\n}\n\nmain();`
};

const CODE_TABS = [
    { key: "starterCodeJava", label: "Java", icon: Coffee },
    { key: "starterCodeCpp", label: "C++", icon: FileCode2 },
    { key: "starterCodePython", label: "Python", icon: Code2 },
    { key: "starterCodeJavaScript", label: "JavaScript", icon: Braces }
];

const DEFAULT_CUSTOM_PROBLEM = {
    title: "", description: "", difficulty: "EASY", topic: "Algorithms", totalPoints: 10,
    constraints: "",
    starterCodeJava: `public class Solution {\n    public static void main(String[] args) {\n        // Your code here\n    }\n}`,
    starterCodeCpp: `#include <iostream>\nusing namespace std;\n\nint main() {\n    return 0;\n}`,
    starterCodePython: `def main():\n    pass\n\nif __name__ == "__main__":\n    main()`,
    starterCodeJavaScript: `function main() {\n    // Your code here\n}\n\nmain();`,
    allowedLanguages: ["JAVA", "PYTHON", "CPP", "JAVASCRIPT"],
    testCases: [{ input: "", expectedOutput: "", hidden: false }]
};

const SUPPORTED_TRANSLATION_LANGUAGES = [
    { code: "af", name: "Afrikaans", native: "Afrikaans", flag: "🇿🇦" },
    { code: "sq", name: "Albanian", native: "Shqip", flag: "🇦🇱" },
    { code: "am", name: "Amharic", native: "አማርኛ", flag: "🇪🇹" },
    { code: "ar", name: "Arabic", native: "العربية", flag: "🇸🇦" },
    { code: "hy", name: "Armenian", native: "Հայերեն", flag: "🇦🇲" },
    { code: "as", name: "Assamese", native: "অসমীয়া", flag: "🇮🇳" },
    { code: "ay", name: "Aymara", native: "Aymar aru", flag: "🇧🇴" },
    { code: "az", name: "Azerbaijani", native: "Azərbaycan dili", flag: "🇦🇿" },
    { code: "bm", name: "Bambara", native: "Bamanankan", flag: "🇲🇱" },
    { code: "eu", name: "Basque", native: "Euskara", flag: "🇪🇸" },
    { code: "be", name: "Belarusian", native: "Беларуская", flag: "🇧🇾" },
    { code: "bn", name: "Bengali", native: "বাংলা", flag: "🇮🇳" },
    { code: "bho", name: "Bhojpuri", native: "भोजपुरी", flag: "🇮🇳" },
    { code: "bs", name: "Bosnian", native: "Bosanski", flag: "🇧🇦" },
    { code: "bg", name: "Bulgarian", native: "Български", flag: "🇧🇬" },
    { code: "my", name: "Burmese", native: "မြန်မာစာ", flag: "🇲🇲" },
    { code: "ca", name: "Catalan", native: "Català", flag: "🇪🇸" },
    { code: "ceb", name: "Cebuano", native: "Sinugboanong Binisaya", flag: "🇵🇭" },
    { code: "ny", name: "Chichewa", native: "ChiCheŵa", flag: "🇲🇼" },
    { code: "zh-CN", name: "Chinese (Simplified)", native: "中文 (简体)", flag: "🇨🇳" },
    { code: "zh-TW", name: "Chinese (Traditional)", native: "中文 (繁體)", flag: "🇹🇼" },
    { code: "co", name: "Corsican", native: "Corsu", flag: "🇫🇷" },
    { code: "hr", name: "Croatian", native: "Hrvatski", flag: "🇭🇷" },
    { code: "cs", name: "Czech", native: "Čeština", flag: "🇨🇿" },
    { code: "da", name: "Danish", native: "Dansk", flag: "🇩🇰" },
    { code: "doi", name: "Dogri", native: "डोगरी", flag: "🇮🇳" },
    { code: "nl", name: "Dutch", native: "Nederlands", flag: "🇳🇱" },
    { code: "en", name: "English", native: "English", flag: "🇺🇸" },
    { code: "eo", name: "Esperanto", native: "Esperanto", flag: "🌍" },
    { code: "et", name: "Estonian", native: "Eesti", flag: "🇪🇪" },
    { code: "ee", name: "Ewe", native: "Eʋegbe", flag: "🇬🇭" },
    { code: "fi", name: "Finnish", native: "Suomi", flag: "🇫🇮" },
    { code: "fr", name: "French", native: "Français", flag: "🇫🇷" },
    { code: "fy", name: "Frisian", native: "Frysk", flag: "🇳🇱" },
    { code: "gl", name: "Galician", native: "Galego", flag: "🇪🇸" },
    { code: "ka", name: "Georgian", native: "ქართული", flag: "🇬🇪" },
    { code: "de", name: "German", native: "Deutsch", flag: "🇩🇪" },
    { code: "el", name: "Greek", native: "Ελληνικά", flag: "🇬🇷" },
    { code: "gn", name: "Guarani", native: "Avañe'ẽ", flag: "🇵🇾" },
    { code: "gu", name: "Gujarati", native: "ગુજરાતી", flag: "🇮🇳" },
    { code: "ht", name: "Haitian Creole", native: "Kreyòl ayisyen", flag: "🇭🇹" },
    { code: "ha", name: "Hausa", native: "Hausa", flag: "🇳🇬" },
    { code: "haw", name: "Hawaiian", native: "Ōlelo Hawaiʻi", flag: "🇺🇸" },
    { code: "he", name: "Hebrew", native: "עברית", flag: "🇮🇱" },
    { code: "hi", name: "Hindi", native: "हिन्दी", flag: "🇮🇳" },
    { code: "hmn", name: "Hmong", native: "Hmoob", flag: "🇱🇦" },
    { code: "hu", name: "Hungarian", native: "Magyar", flag: "🇭🇺" },
    { code: "is", name: "Icelandic", native: "Íslenska", flag: "🇮🇸" },
    { code: "ig", name: "Igbo", native: "Asụsụ Igbo", flag: "🇳🇬" },
    { code: "ilo", name: "Ilocano", native: "Pagsasao nga Ilokano", flag: "🇵🇭" },
    { code: "id", name: "Indonesian", native: "Bahasa Indonesia", flag: "🇮🇩" },
    { code: "ga", name: "Irish", native: "Gaeilge", flag: "🇮🇪" },
    { code: "it", name: "Italian", native: "Italiano", flag: "🇮🇹" },
    { code: "ja", name: "Japanese", native: "日本語", flag: "🇯🇵" },
    { code: "kn", name: "Kannada", native: "ಕನ್ನಡ", flag: "🇮🇳" },
    { code: "kk", name: "Kazakh", native: "Қазақ тілі", flag: "🇰🇿" },
    { code: "km", name: "Khmer", native: "ភាសាខ្មែរ", flag: "🇰🇭" },
    { code: "rw", name: "Kinyarwanda", native: "Ikinyarwanda", flag: "🇷🇼" },
    { code: "gom", name: "Konkani", native: "कोंकणी", flag: "🇮🇳" },
    { code: "ko", name: "Korean", native: "한국어", flag: "🇰🇷" },
    { code: "kri", name: "Krio", native: "Krio", flag: "🇸🇱" },
    { code: "ku", name: "Kurdish", native: "Kurdî", flag: "🇮🇶" },
    { code: "ky", name: "Kyrgyz", native: "Кыргызча", flag: "🇰🇬" },
    { code: "lo", name: "Lao", native: "ພາສາລາວ", flag: "🇱🇦" },
    { code: "la", name: "Latin", native: "Latina", flag: "🏛️" },
    { code: "lv", name: "Latvian", native: "Latviešu", flag: "🇱🇻" },
    { code: "ln", name: "Lingala", native: "Lingála", flag: "🇨🇩" },
    { code: "lt", name: "Lithuanian", native: "Lietuvių", flag: "🇱🇹" },
    { code: "lg", name: "Luganda", native: "Luganda", flag: "🇺🇬" },
    { code: "lb", name: "Luxembourgish", native: "Lëtzebuergesch", flag: "🇱🇺" },
    { code: "mk", name: "Macedonian", native: "Македонски", flag: "🇲🇰" },
    { code: "mai", name: "Maithili", native: "मैथिली", flag: "🇮🇳" },
    { code: "mg", name: "Malagasy", native: "Malagasy", flag: "🇲🇬" },
    { code: "ms", name: "Malay", native: "Bahasa Melayu", flag: "🇲🇾" },
    { code: "ml", name: "Malayalam", native: "മലയാളം", flag: "🇮🇳" },
    { code: "mt", name: "Maltese", native: "Malti", flag: "🇲🇹" },
    { code: "mr", name: "Marathi", native: "मराठी", flag: "🇮🇳" },
    { code: "mni-Mtei", name: "Meiteilon (Manipuri)", native: "মৈতৈলোন্", flag: "🇮🇳" },
    { code: "lus", name: "Mizo", native: "Mizo tawng", flag: "🇮🇳" },
    { code: "mn", name: "Mongolian", native: "Монгол хэл", flag: "🇲🇳" },
    { code: "ne", name: "Nepali", native: "नेपाली", flag: "🇳🇵" },
    { code: "or", name: "Odia (Oriya)", native: "ଓଡ଼ିଆ", flag: "🇮🇳" },
    { code: "om", name: "Oromo", native: "Afaan Oromoo", flag: "🇪🇹" },
    { code: "ps", name: "Pashto", native: "پښتو", flag: "🇦🇫" },
    { code: "fa", name: "Persian", native: "فارسی", flag: "🇮🇷" },
    { code: "pl", name: "Polish", native: "Polski", flag: "🇵🇱" },
    { code: "pt", name: "Portuguese", native: "Português", flag: "🇵🇹" },
    { code: "pa", name: "Punjabi", native: "ਪੰਜਾਬੀ", flag: "🇮🇳" },
    { code: "qu", name: "Quechua", native: "Runa Simi", flag: "🇵🇪" },
    { code: "ro", name: "Romanian", native: "Română", flag: "🇷🇴" },
    { code: "ru", name: "Russian", native: "Русский", flag: "🇷🇺" },
    { code: "sm", name: "Samoan", native: "Gagana Samoa", flag: "🇼🇸" },
    { code: "sa", name: "Sanskrit", native: "संस्कृतम्", flag: "🇮🇳" },
    { code: "gd", name: "Scots Gaelic", native: "Gàidhlig", flag: "🏴󠁧󠁢󠁳󠁣󠁴󠁿" },
    { code: "nso", name: "Sepedi", native: "Sesotho sa Leboa", flag: "🇿🇦" },
    { code: "sr", name: "Serbian", native: "Српски", flag: "🇷🇸" },
    { code: "st", name: "Sesotho", native: "Sesotho", flag: "🇱🇸" },
    { code: "sn", name: "Shona", native: "chiShona", flag: "🇿🇼" },
    { code: "sd", name: "Sindhi", native: "سنڌي", flag: "🇵🇰" },
    { code: "si", name: "Sinhala", native: "සිංහල", flag: "🇱🇰" },
    { code: "sk", name: "Slovak", native: "Slovenčina", flag: "🇸🇰" },
    { code: "sl", name: "Slovenian", native: "Slovenščina", flag: "🇸🇮" },
    { code: "es", name: "Spanish", native: "Español", flag: "🇪🇸" },
    { code: "sw", name: "Swahili", native: "Kiswahili", flag: "🇰🇪" },
    { code: "sv", name: "Swedish", native: "Svenska", flag: "🇸🇪" },
    { code: "tg", name: "Tajik", native: "Тоҷикӣ", flag: "🇹🇯" },
    { code: "ta", name: "Tamil", native: "தமிழ்", flag: "🇮🇳" },
    { code: "te", name: "Telugu", native: "తెలుగు", flag: "🇮🇳" },
    { code: "th", name: "Thai", native: "ไทย", flag: "🇹🇭" },
    { code: "ti", name: "Tigrinya", native: "ትግርኛ", flag: "🇪🇷" },
    { code: "ts", name: "Tsonga", native: "Xitsonga", flag: "🇿🇦" },
    { code: "tr", name: "Turkish", native: "Türkçe", flag: "🇹🇷" },
    { code: "tk", name: "Turkmen", native: "Türkmen dili", flag: "🇹🇲" },
    { code: "uk", name: "Ukrainian", native: "Українська", flag: "🇺🇦" },
    { code: "ur", name: "Urdu", native: "اردو", flag: "🇵🇰" },
    { code: "uz", name: "Uzbek", native: "Oʻzbekcha", flag: "🇺🇿" },
    { code: "vi", name: "Vietnamese", native: "Tiếng Việt", flag: "🇻🇳" },
    { code: "cy", name: "Welsh", native: "Cymraeg", flag: "🏴󠁧󠁢󠁷󠁬󠁳󠁿" },
    { code: "xh", name: "Xhosa", native: "isiXhosa", flag: "🇿🇦" },
    { code: "yi", name: "Yiddish", native: "ייִדיש", flag: "IL" },
    { code: "yo", name: "Yoruba", native: "Èdè Yorùbá", flag: "NG" },
    { code: "zu", name: "Zulu", native: "isiZulu", flag: "🇿🇦" }
];

function Dashboard() {
    const { logout, user, setUser } = useAuth();
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState("metrics");
    const [problems, setProblems] = useState([]);
    const [submissions, setSubmissions] = useState([]);
    const [submissionsError, setSubmissionsError] = useState("");
    
    // Leaderboard State
    const [leaderboard, setLeaderboard] = useState([]);
    const [leaderboardSort, setLeaderboardSort] = useState("SOLVED");
    const [leaderboardLangFilter, setLeaderboardLangFilter] = useState("ALL");
    const [leaderboardSearch, setLeaderboardSearch] = useState("");

    // Submissions State Filters
    const [submissionLangFilter, setSubmissionLangFilter] = useState("ALL");
    const [submissionSearch, setSubmissionSearch] = useState("");

    // Support State
    const [tickets, setTickets] = useState([]);
    const [supportFilter, setSupportFilter] = useState("ALL");
    const [supportSearch, setSupportSearch] = useState("");
    const [showCreateTicketModal, setShowCreateTicketModal] = useState(false);
    const [ticketForm, setTicketForm] = useState({ category: "Technical Issue", subject: "", description: "" });
    const [ticketMessage, setTicketMessage] = useState({ type: "", text: "" });
    const [submittingTicket, setSubmittingTicket] = useState(false);

    // Playground state
    const playgroundRef = useRef(null);
    const [isFullScreen, setIsFullScreen] = useState(false);
    const [compilerLang, setPlaygroundLang] = useState("JAVA");
    const [compilerCode, setPlaygroundCode] = useState(BOILERPLATES.JAVA);
    const [compilerInput, setPlaygroundInput] = useState("");
    const [compilerOutput, setPlaygroundOutput] = useState("");
    const [compilerRunning, setPlaygroundRunning] = useState(false);
    const [compilerMeta, setPlaygroundMeta] = useState(null);

    // Certificates & Courses state
    const [certTab, setCertTab] = useState("MILESTONES"); 
    const [certificates, setCertificates] = useState([]);
    const [courses, setCourses] = useState([]);
    const [selectedCert, setSelectedCert] = useState(null);
    const [claimingMilestone, setClaimingMilestone] = useState(null);
    const [certMessage, setCertMessage] = useState({ type: "", text: "" });

    // Translation State
    const [currentAppLanguage, setCurrentAppLanguage] = useState("en");
    const [languageSearch, setLanguageSearch] = useState("");

    // Stats state
    const [stats, setStats] = useState({
        currentStreak: 0,
        dailyObjective: "Solve your first challenge to initialize your streak!",
        solvedCount: 0,
        averageExecutionTime: 0.0,
        averageMemoryUsed: 0.0,
        totalScore: 0
    });

    const [selectedTopic, setSelectedTopic] = useState("");
    const [selectedDifficulty, setSelectedDifficulty] = useState("ALL");
    const [searchQuery, setSearchQuery] = useState("");
    const [loading, setLoading] = useState(true);

    const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [showPassword, setShowPassword] = useState(false);

    // Profile Settings
    const [profileForm, setProfileForm] = useState({
        name: user?.fullName || user?.name || "",
        username: user?.username || "",
        email: user?.email || "",
        phone: user?.phone || "",
        password: "",
        confirmPassword: "",
        gender: user?.gender || "",
        birthDate: user?.birthDate || "",
        bio: user?.bio || "",
        githubUrl: user?.githubUrl || "",
        linkedinUrl: user?.linkedinUrl || "",
        portfolioUrl: user?.portfolioUrl || "",
        preferredLanguage: user?.preferredLanguage || "JAVA",
        institution: user?.institution || "",
        degree: user?.degree || "",
        graduationYear: user?.graduationYear || "",
        skills: user?.skills || "",
        profilePic: user?.profilePic || null,
        isHostVerified: user?.isHostVerified || false,
        organizationDetails: user?.organizationDetails || ""
    });
    const [profileMessage, setProfileMessage] = useState({ type: "", text: "" });
    const [updatingProfile, setUpdatingProfile] = useState(false);
    const [settingsSection, setSettingsSection] = useState("profile");
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Assessment Feature State
    const [contests, setContests] = useState([]);
    const [contestFilter, setContestFilter] = useState("ALL");
    const [contestSearch, setContestSearch] = useState("");
    const [showCreateContestModal, setShowCreateContestModal] = useState(false);
    const [wizardStep, setWizardStep] = useState(1);
    const [contestSuccessMsg, setContestMessage] = useState({ type: "", text: "" });
    const [problemMode, setProblemMode] = useState("LIBRARY");
    
    // Detailed Assessment Host Request State
    const [showHostReqModal, setShowHostReqModal] = useState(false);
    const [hostReqForm, setHostReqForm] = useState({
        companyName: "",
        designation: "",
        expectedVolume: "1-50",
        websiteUrl: "",
        linkedIn: "",
        useCase: ""
    });
    const [isSubmittingHostReq, setIsSubmittingHostReq] = useState(false);

    const [inspectedContest, setInspectedContest] = useState(null);
    const [contestLeaderboard, setContestLeaderboard] = useState([]);
    const [contestLbSearch, setContestLbSearch] = useState("");
    const [contestLbSort, setContestLbSort] = useState("SCORE");
    const [contestLbStatusFilter, setContestLbStatusFilter] = useState("ALL");

    const [selectedTicket, setSelectedTicket] = useState(null);
    const [sendingInvites, setSendingInvites] = useState(false);

    const [contestForm, setContestForm] = useState({
        title: "",
        description: "",
        startTime: "",
        endTime: "",
        durationMinutes: 60,
        isPrivate: false,
        allowedLanguages: ["JAVA", "PYTHON", "CPP", "JAVASCRIPT"],
        selectedProblemIds: [],
        customProblems: [],
        invitedEmailsList: []
    });
    const [emailDraft, setEmailDraft] = useState("");
    const [emailDraftError, setEmailDraftError] = useState("");
    const [editingContestId, setEditingContestId] = useState(null);

    const [newCustomProblem, setNewCustomProblem] = useState(DEFAULT_CUSTOM_PROBLEM);
    const [activeCustomCodeTab, setActiveCustomCodeTab] = useState("starterCodeJava");

    const topics = [
        { label: "All Topics", icon: <Layers size={13} /> },
        { label: "Arrays", icon: <Hash size={13} /> },
        { label: "String", icon: <Sparkles size={13} /> },
        { label: "Hash Table", icon: <Zap size={13} /> },
        { label: "Math", icon: <Cpu size={13} /> },
        { label: "Dynamic Programming", icon: <Activity size={13} /> },
        { label: "Sorting", icon: <Sliders size={13} /> }
    ];

    const MILESTONES_DEF = [
        { type: "PRO_250", title: "CodeXO Algorithmic Vanguard", reqCount: 250, description: "Solve 250 problems on CodeXO to demonstrate advanced problem-solving efficiency." },
        { type: "MASTER_500", title: "CodeXO Senior Competitive Programmer", reqCount: 500, description: "Solve 500 problems across complex data structures and algorithmic patterns." },
        { type: "EXPERT_1000", title: "CodeXO Grandmaster Centurion", reqCount: 1000, description: "Solve 1000 problems to reach grandmaster status in algorithmic mastery." }
    ];

    const getActiveUserId = () => {
        let id = user?.id || user?.userId || user?.nodeId;
        if (!id) {
            try {
                const localUser = JSON.parse(localStorage.getItem("user") || "{}");
                id = localUser?.id || localUser?.userId;
            } catch (e) {
            }
        }
        return id || null;
    };

    const getProfileImageSrc = (picStr) => {
        if (!picStr) return null;
        if (picStr.startsWith("http")) return picStr;
        return `http://localhost:8080${picStr}`;
    };
    
    // Live synced avatar from profileForm OR fallback to context
    const currentAvatarUrl = getProfileImageSrc(profileForm.profilePic || user?.profilePic);
	
	const refreshAuthUser = async () => {
    const uid = getActiveUserId();
    if (!uid) return;
    try {
        const res = await API.get(`/users/${uid}`);
        if (res.data) {
            const updatedUser = { ...user, ...res.data };
            localStorage.setItem("user", JSON.stringify(updatedUser));
            if (setUser) setUser(updatedUser);
            // Also sync profile form state if needed
            setProfileForm(prev => ({
                ...prev,
                isHostVerified: res.data.isHostVerified || false,
                organizationDetails: res.data.organizationDetails || ""
            }));
        }
    } catch (err) {
        console.error("Failed to refresh user state", err);
    }
};
	
    useEffect(() => {
        const uid = getActiveUserId();
        if (!uid) return; 
        fetchWorkspaceStats();
        fetchSubmissions();
        fetchProblems(); 
        fetchLeaderboard();
        fetchUserCertificates();
        fetchContests();
    }, [user]);

    useEffect(() => {
        const uid = getActiveUserId();
        if (!uid) return; 

        if (activeTab === "library") fetchProblems();
        else if (activeTab === "leaderboard") fetchLeaderboard();
        else if (activeTab === "submissions") fetchSubmissions();
        else if (activeTab === "certificates") {
            fetchUserCertificates();
            fetchCoursesData();
        }
        else if (activeTab === "profile") fetchFullUserProfile();
        else if (activeTab === "support") fetchTickets();
        else if (activeTab === "contests") {
            fetchContests();
            fetchProblems();
        }
        else if (activeTab === "metrics") {
            fetchWorkspaceStats();
            fetchSubmissions();
            fetchLeaderboard();
        }
    }, [activeTab, user, certTab]);

    useEffect(() => {
        if (activeTab === "library") fetchProblems();
    }, [selectedTopic]);

    useEffect(() => {
        if (activeTab === "leaderboard") fetchLeaderboard();
    }, [leaderboardSort]);

    useEffect(() => {
        if (!profileMessage.text) return;
        const t = setTimeout(() => setProfileMessage({ type: "", text: "" }), 5000);
        return () => clearTimeout(t);
    }, [profileMessage]);

    useEffect(() => {
        if (!certMessage.text) return;
        const t = setTimeout(() => setCertMessage({ type: "", text: "" }), 5000);
        return () => clearTimeout(t);
    }, [certMessage]);

    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === "Escape") {
                setSelectedCert(null);
                setInspectedContest(null);
                setShowCreateTicketModal(false);
                setShowHostReqModal(false);
            }
        };
        window.addEventListener("keydown", handleEscape);
        return () => window.removeEventListener("keydown", handleEscape);
    }, []);

    useEffect(() => {
        const handleFullscreenChange = () => setIsFullScreen(!!document.fullscreenElement);
        document.addEventListener("fullscreenchange", handleFullscreenChange);
        return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
    }, []);

    const changeLanguage = (langCode) => {
        setCurrentAppLanguage(langCode);
        const selectElem = document.querySelector(".goog-te-combo");
        if (selectElem) {
            selectElem.value = langCode;
            selectElem.dispatchEvent(new Event("change"));
        } else {
            document.cookie = `googtrans=/en/${langCode}; path=/; domain=${window.location.hostname}`;
            document.cookie = `googtrans=/en/${langCode}; path=/;`;
            window.location.reload();
        }
    };

    const fetchTickets = async () => {
        const uid = getActiveUserId();
        if (!uid) return;
        setLoading(true);
        try {
            const res = await API.get(`/support/user/${uid}`);
            setTickets(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error("Failed to fetch tickets", err);
            setTickets([]);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateTicketSubmit = async (e) => {
        e.preventDefault();
        const uid = getActiveUserId();
        if (!uid) return;

        if (!ticketForm.subject.trim() || !ticketForm.description.trim()) {
            setTicketMessage({ type: "error", text: "Subject and description are required." });
            return;
        }
        setSubmittingTicket(true);
        try {
            const payload = { ...ticketForm, userId: uid };
            const res = await API.post("/support", payload);
            setTickets([res.data, ...tickets]);
            setTicketMessage({ type: "success", text: "Ticket created successfully! Our team will review it shortly." });
            setTimeout(() => {
                setShowCreateTicketModal(false);
                setTicketForm({ category: "Technical Issue", subject: "", description: "" });
                setTicketMessage({ type: "", text: ""});
            }, 2000);
        } catch (err) {
            setTicketMessage({ type: "error", text: "Failed to create ticket. Please try again later." });
        } finally {
            setSubmittingTicket(false);
        }
    };

    const fetchFullUserProfile = async () => {
        const uid = getActiveUserId();
        if (!uid) return;
        try {
            const res = await API.get(`/users/${uid}`);
            if (res.data) {
                setProfileForm({
                    name: res.data.fullName || res.data.name || "",
                    username: res.data.username || "",
                    email: res.data.email || "",
                    phone: res.data.phone || "",
                    password: "",
                    confirmPassword: "",
                    gender: res.data.gender || "",
                    birthDate: res.data.birthDate || "",
                    bio: res.data.bio || "",
                    githubUrl: res.data.githubUrl || "",
                    linkedinUrl: res.data.linkedinUrl || "",
                    portfolioUrl: res.data.portfolioUrl || "",
                    preferredLanguage: res.data.preferredLanguage || "JAVA",
                    institution: res.data.institution || "",
                    degree: res.data.degree || "",
                    graduationYear: res.data.graduationYear || "",
                    skills: res.data.skills || "",
                    profilePic: res.data.profilePic || null,
                    isHostVerified: res.data.isHostVerified || false,
                    organizationDetails: res.data.organizationDetails || ""
                });
            }
        } catch (err) {
            console.error("Could not fetch user profile details.");
        }
    };

    const fetchProblems = async () => {
        const uid = getActiveUserId();
        if (!uid) return;
        setLoading(true);
        try {
            const topicParam = selectedTopic && selectedTopic !== "All Topics" ? `&topic=${selectedTopic}` : "";
            const response = await API.get(`/problems/dashboard?userId=${uid}${topicParam}`);
            setProblems(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            setProblems([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchLeaderboard = async () => {
        setLoading(true);
        try {
            const response = await API.get(`/leaderboard?sortBy=${leaderboardSort}`);
            setLeaderboard(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            setLeaderboard([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchSubmissions = async () => {
        const uid = getActiveUserId();
        if (!uid) return;
        setSubmissionsError("");
        try {
            const response = await API.get(`/submissions/user/${uid}`);
            if (!Array.isArray(response.data)) {
                setSubmissions([]);
                setSubmissionsError("Failed to load submission history.");
                return;
            }
            setSubmissions(response.data);
        } catch (err) {
            setSubmissions([]);
            setSubmissionsError("Could not retrieve code execution metrics.");
        }
    };

    const fetchWorkspaceStats = async () => {
        const uid = getActiveUserId();
        if (!uid) return;
        try {
            const response = await API.get(`/dashboard/stats?userId=${uid}`);
            setStats(response.data);
        } catch (err) {
            console.error("Failed to load user statistics.");
        }
    };

    const fetchUserCertificates = async () => {
        setLoading(true);
        try {
            const response = await API.get("/certificates/my");
            setCertificates(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            setCertificates([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchCoursesData = async () => {
        try {
            const response = await API.get("/courses");
            setCourses(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            console.error("Failed to fetch courses", err);
        }
    };

    const fetchContests = async () => {
        const uid = getActiveUserId();
        if (!uid) return;
        setLoading(true);
        try {
            const response = await API.get(`/contests?userId=${uid}`);
            setContests(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            setContests([]);
        } finally {
            setLoading(false);
        }
    };

    const handleProfilePicUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("file", file);

        try {
            const res = await API.post("/users/profile-pic", formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            const updatedProfilePic = res.data.profilePic || res.data.url;
            setProfileForm(prev => ({ ...prev, profilePic: updatedProfilePic }));
            
            try {
                const currentUserStr = localStorage.getItem("user");
                if (currentUserStr) {
                    const currentUserObj = JSON.parse(currentUserStr);
                    currentUserObj.profilePic = updatedProfilePic;
                    localStorage.setItem("user", JSON.stringify(currentUserObj));
                    if (setUser) setUser(currentUserObj); // Update global auth context
                }
            } catch (err) {}

            setProfileMessage({ type: "success", text: "Profile picture updated successfully!" });
        } catch (err) {
            setProfileMessage({ type: "error", text: "Failed to upload image. Please try again." });
        }
    };

    const handleHostVerificationSubmit = async (e) => {
        e.preventDefault();
        const uid = getActiveUserId();
        if (!uid || !hostReqForm.companyName.trim()) return;

        setIsSubmittingHostReq(true);
        try {
            const detailsString = `Company: ${hostReqForm.companyName}\nRole: ${hostReqForm.designation}\nCandidate Volume: ${hostReqForm.expectedVolume}\nWebsite: ${hostReqForm.websiteUrl}\nLinkedIn: ${hostReqForm.linkedIn}\nUse Case: ${hostReqForm.useCase}`;
            
            await API.post(`/users/${uid}/apply-host`, {
                organizationDetails: detailsString
            });
            
            setProfileForm(prev => ({ ...prev, organizationDetails: detailsString }));
            setContestMessage({ type: "success", text: "Verification request submitted! An admin will review your details." });
            setShowHostReqModal(false);
        } catch (err) {
            setContestMessage({ type: "error", text: "Failed to submit request." });
        } finally {
            setIsSubmittingHostReq(false);
        }
    };

    const downloadGlobalCSV = () => {
        const headers = ["Rank", "Username", "Top Language", "Accuracy (%)", "Avg Runtime (ms)", "Avg Memory (MB)", "Easy Solved", "Medium Solved", "Hard Solved", "Total Solved"];
        const rows = sortedLeaderboard.map(r => [
            r.currentRank || "-",
            r.username || "-",
            r.mostUsedLanguage || "N/A",
            r.acceptanceRate?.toFixed(1) || "0.0",
            r.avgExecutionTime != null ? (r.avgExecutionTime * 1000).toFixed(0) : "-",
            r.avgMemoryUsed != null ? Number(r.avgMemoryUsed).toFixed(1) : "-",
            r.easySolved || 0,
            r.mediumSolved || 0,
            r.hardSolved || 0,
            r.problemsSolved || 0
        ]);
        
        const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
        const link = document.createElement("a");
        link.href = encodeURI(csvContent);
        link.download = "global_leaderboard.csv";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const downloadContestCSV = () => {
        const headers = ["Rank", "Username", "Problems Solved", "Total Score"];
        const rows = filteredContestLb.map((lb, i) => [
            lb.rank || i + 1,
            lb.username || "-",
            lb.problemsSolved ?? lb.solvedCount ?? "-", 
            lb.score || 0
        ]);

        const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
        const link = document.createElement("a");
        link.href = encodeURI(csvContent);
        link.download = `${inspectedContest?.title || 'assessment'}_standings.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const toggleFullScreen = () => {
        if (!document.fullscreenElement) {
            if (playgroundRef.current?.requestFullscreen) {
                playgroundRef.current.requestFullscreen();
            }
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    };

    const handleLanguageChange = (lang) => {
        setPlaygroundLang(lang);
        if (!compilerCode || Object.values(BOILERPLATES).includes(compilerCode)) {
            setPlaygroundCode(BOILERPLATES[lang] || "");
        }
    };

    const formatOutputText = (val) => {
        if (val === null || val === undefined) return "";
        if (typeof val === "string") return val;
        if (typeof val === "object") return JSON.stringify(val, null, 2);
        return String(val);
    };

    const handleRunPlaygroundCode = async () => {
        setPlaygroundRunning(true);
        setPlaygroundOutput("");
        setPlaygroundMeta(null);
        try {
            const response = await API.post("/execute/run", {
                language: compilerLang,
                code: compilerCode,
                input: compilerInput
            });
            const data = response.data;
            
            let rawOutput = data.output;
            if (!rawOutput && data.testCases && data.testCases.length > 0) {
                rawOutput = data.testCases[0].output;
            }

            const cleanOutput = formatOutputText(rawOutput);

            setPlaygroundOutput(cleanOutput || "Code executed successfully with no output.");
            setPlaygroundMeta({
                status: data.status || "COMPLETED",
                executionTime: data.executionTime,
                memoryUsed: data.memoryUsed
            });
        } catch (err) {
            const errData = err.response?.data;
            const errOutput = formatOutputText(
                errData?.output || errData?.error || errData?.message || "Compilation or Execution Error."
            );
            setPlaygroundOutput(errOutput);
            setPlaygroundMeta({ status: "ERROR" });
        } finally {
            setPlaygroundRunning(false);
        }
    };

    const handleInspectContest = async (contest) => {
        const uid = getActiveUserId();
        if (!uid) return;
        setInspectedContest(contest);
        setContestLbSearch("");
        setContestLbSort("SCORE");
        setContestLbStatusFilter("ALL");
        try {
            const detailRes = await API.get(`/contests/${contest.id}?userId=${uid}`);
            setInspectedContest(detailRes.data);

            try {
                const lbRes = await API.get(`/contests/${contest.id}/leaderboard`);
                setContestLeaderboard(Array.isArray(lbRes.data) ? lbRes.data : []);
            } catch {
                setContestLeaderboard([]);
            }
        } catch (err) {
            console.error("Failed to fetch assessment details:", err);
        }
    };

    const handleSendInvites = async (contestId) => {
        if (!contestId) return;
        setSendingInvites(true);
        try {
            const res = await API.post(`/contests/${contestId}/resend-invites`);
            const count = res?.data?.resent ?? 0;
            setContestMessage({ type: "success", text: `Invitation email${count === 1 ? "" : "s"} sent to ${count} candidate${count === 1 ? "" : "s"}.` });
        } catch (err) {
            setContestMessage({ type: "error", text: err.response?.data?.message || "Failed to send invitation emails." });
        } finally {
            setSendingInvites(false);
        }
    };

    const handleWizardNextStep = () => {
        if (wizardStep === 1) {
            if (!contestForm.title.trim() || !contestForm.description.trim()) {
                setContestMessage({ type: "error", text: "Please provide a valid title and description." });
                return;
            }
        } else if (wizardStep === 2) {
            if (!contestForm.startTime || !contestForm.endTime) {
                setContestMessage({ type: "error", text: "Please select start and end times." });
                return;
            }
            if (new Date(contestForm.endTime) <= new Date(contestForm.startTime)) {
                setContestMessage({ type: "error", text: "End time must be set after start time." });
                return;
            }
            if (!contestForm.durationMinutes || contestForm.durationMinutes < 5) {
                setContestMessage({ type: "error", text: "Please set a valid test duration (minimum 5 minutes)." });
                return;
            }
        } else if (wizardStep === 3) {
            if (contestForm.selectedProblemIds.length === 0 && contestForm.customProblems.length === 0) {
                setContestMessage({ type: "error", text: "Please select at least one problem." });
                return;
            }
        }
        setContestMessage({ type: "", text: "" });
        setWizardStep((prev) => prev + 1);
    };

    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const handleAddInviteEmail = () => {
        const candidate = emailDraft.trim().toLowerCase();
        if (!candidate) return;
        if (!EMAIL_REGEX.test(candidate)) {
            setEmailDraftError("Please enter a valid email address.");
            return;
        }
        if (contestForm.invitedEmailsList.includes(candidate)) {
            setEmailDraftError("This email has already been added.");
            return;
        }
        setContestForm(prev => ({ ...prev, invitedEmailsList: [...prev.invitedEmailsList, candidate] }));
        setEmailDraft("");
        setEmailDraftError("");
    };

    const handleRemoveInviteEmail = (email) => {
        setContestForm(prev => ({ ...prev, invitedEmailsList: prev.invitedEmailsList.filter((e) => e !== email) }));
    };

    const handleOpenManageContest = (contest) => {
        setEditingContestId(contest.id);
        setContestForm({
            title: contest.title || "",
            description: contest.description || "",
            startTime: contest.startTime ? contest.startTime.substring(0, 16) : "",
            endTime: contest.endTime ? contest.endTime.substring(0, 16) : "",
            durationMinutes: contest.durationMinutes || 60,
            isPrivate: !!contest.isPrivate,
            allowedLanguages: contest.allowedLanguages?.length ? contest.allowedLanguages : ["JAVA", "PYTHON", "CPP", "JAVASCRIPT"],
            selectedProblemIds: contest.problemIds || [],
            customProblems: contest.customProblems || [],
            invitedEmailsList: contest.invitedEmails || []
        });
        setEmailDraft("");
        setEmailDraftError("");
        setWizardStep(1);
        setProblemMode("LIBRARY");
        setContestMessage({ type: "", text: "" });
        setShowCreateContestModal(true);
    };

    const handleAddCustomProblemToContest = () => {
        if (!newCustomProblem.title.trim() || !newCustomProblem.description.trim()) {
            alert("Please provide title and description.");
            return;
        }
        if (newCustomProblem.allowedLanguages.length === 0) {
            alert("Please select allowed languages.");
            return;
        }

        const createdObj = {
            ...newCustomProblem,
            id: `CUSTOM-${Date.now()}`
        };

        setContestForm(prev => ({
            ...prev,
            customProblems: [...prev.customProblems, createdObj]
        }));

        setNewCustomProblem(DEFAULT_CUSTOM_PROBLEM);
        setActiveCustomCodeTab("starterCodeJava");
    };

    const handleRemoveCustomProblem = (index) => {
        setContestForm(prev => ({
            ...prev,
            customProblems: prev.customProblems.filter((_, i) => i !== index)
        }));
    };

    const handleAddTestCaseToCustomProb = () => {
        setNewCustomProblem(prev => ({
            ...prev,
            testCases: [...prev.testCases, { input: "", expectedOutput: "", hidden: false }]
        }));
    };

    const handleRemoveTestCaseFromCustomProb = (index) => {
        setNewCustomProblem(prev => ({
            ...prev,
            testCases: prev.testCases.filter((_, i) => i !== index)
        }));
    };

    const handleCreateContestSubmit = async (e) => {
        e.preventDefault();
        const uid = getActiveUserId();
        if (!uid) return;
        setLoading(true);
        try {
            const payload = {
                ...contestForm,
                hostUserId: uid,
                durationMinutes: Number(contestForm.durationMinutes) || 60,
                invitedEmailsList: contestForm.invitedEmailsList
            };
            if (editingContestId) {
                await API.put(`/contests/${editingContestId}`, payload);
                setContestMessage({ type: "success", text: "Assessment updated successfully!" });
            } else {
                await API.post("/contests", payload);
                setContestMessage({ type: "success", text: "Assessment arena created and published successfully!" });
            }
            setShowCreateContestModal(false);
            setWizardStep(1);
            setEditingContestId(null);
            fetchContests();
        } catch (err) {
            setContestMessage({ type: "error", text: err.response?.data?.message || "Failed to save assessment." });
        } finally {
            setLoading(false);
        }
    };

    const handleClaimCertificate = async (milestoneType) => {
        setClaimingMilestone(milestoneType);
        setCertMessage({ type: "", text: "" });
        try {
            const response = await API.post(`/certificates/claim/${milestoneType}`);
            const claimedCert = response.data;

            setCertMessage({ type: "success", text: "Certificate claimed successfully!" });
            setCertificates((prev) => [claimedCert, ...prev.filter((c) => c.id !== claimedCert.id)]);
            setSelectedCert(claimedCert);
        } catch (err) {
            const rawMsg = err.response?.data?.message || err.response?.data || "Failed to claim certificate.";
            const msgString = typeof rawMsg === 'string' ? rawMsg : JSON.stringify(rawMsg);
            setCertMessage({ type: "error", text: msgString });
        } finally {
            setClaimingMilestone(null);
        }
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        const uid = getActiveUserId();
        if (!uid) return;

        if (profileForm.password && profileForm.password !== profileForm.confirmPassword) {
            setProfileMessage({ type: "error", text: "New password and confirmation do not match." });
            setSettingsSection("security");
            return;
        }

        setUpdatingProfile(true);
        setProfileMessage({ type: "", text: "" });
        try {
            const { confirmPassword, ...payload } = profileForm;
            await API.put(`/users/${uid}`, payload);
            setProfileMessage({ type: "success", text: "Your settings have been saved." });
            setShowPassword(false);
            setShowConfirmPassword(false);
            setProfileForm((prev) => ({ ...prev, password: "", confirmPassword: "" }));
            fetchWorkspaceStats(); // refresh user info globally if possible
        } catch (err) {
            setProfileMessage({ type: "error", text: "Failed to save settings. Try again." });
        } finally {
            setUpdatingProfile(false);
        }
    };

    const handleSort = (key) => {
        setSortConfig((prev) => {
            if (prev.key === key) {
                return { key, direction: prev.direction === "asc" ? "desc" : "asc" };
            }
            return { key, direction: "asc" };
        });
    };

    const renderSortIcon = (key) => {
        if (sortConfig.key !== key) return <ArrowUpDown size={12} className="sort-icon idle" />;
        return sortConfig.direction === "asc" ? (
            <ArrowUp size={12} className="sort-icon active" />
        ) : (
            <ArrowDown size={12} className="sort-icon active" />
        );
    };

    // Memoized Filters
    const filteredProblems = useMemo(() => {
        return problems.filter((prob) => {
            const query = searchQuery.trim().toLowerCase();
            const matchesSearch = prob.title?.toLowerCase().includes(query) || prob.id?.toString().includes(query);
            const matchesDifficulty = selectedDifficulty === "ALL" 
                ? true 
                : prob.difficulty?.toUpperCase() === selectedDifficulty;
            return matchesSearch && matchesDifficulty;
        });
    }, [problems, searchQuery, selectedDifficulty]);

    const sortedProblems = useMemo(() => {
        const DIFFICULTY_RANK = { EASY: 0, MEDIUM: 1, HARD: 2 };
        return [...filteredProblems].sort((a, b) => {
            if (!sortConfig.key) return 0;
            const dir = sortConfig.direction === "asc" ? 1 : -1;
            switch (sortConfig.key) {
                case "title": return (a.title || "").localeCompare(b.title || "") * dir;
                case "acceptanceRate": return ((a.acceptanceRate ?? 0) - (b.acceptanceRate ?? 0)) * dir;
                case "difficulty": return ((DIFFICULTY_RANK[a.difficulty?.toUpperCase()] ?? 0) - (DIFFICULTY_RANK[b.difficulty?.toUpperCase()] ?? 0)) * dir;
                case "status": return (a.userStatus || "").localeCompare(b.userStatus || "") * dir;
                default: return 0;
            }
        });
    }, [filteredProblems, sortConfig]);

    const solvedCategories = useMemo(() => {
        return problems.reduce((acc, curr) => {
            if (acc[curr.difficulty?.toUpperCase()] !== undefined && curr.userStatus?.toUpperCase() === "SOLVED") {
                acc[curr.difficulty.toUpperCase()] += 1;
            }
            return acc;
        }, { EASY: 0, MEDIUM: 0, HARD: 0 });
    }, [problems]);

    const distinctSolvedFromSubmissions = useMemo(() => {
        return new Set(
            submissions
                .filter(s => s.status?.toUpperCase() === "ACCEPTED" || s.status?.toUpperCase() === "SUCCESS")
                .map(s => s.problemId)
        ).size;
    }, [submissions]);

    const totalSolved = distinctSolvedFromSubmissions > 0 
        ? distinctSolvedFromSubmissions 
        : (stats.solvedCount || (solvedCategories.EASY + solvedCategories.MEDIUM + solvedCategories.HARD));

    const maxCategoryCount = Math.max(solvedCategories.EASY, solvedCategories.MEDIUM, solvedCategories.HARD, 1);

    const filteredTickets = useMemo(() => {
        return tickets.filter((tkt) => {
            const matchesSearch = tkt.subject?.toLowerCase().includes(supportSearch.toLowerCase()) || tkt.id?.toLowerCase().includes(supportSearch.toLowerCase());
            const matchesStatus = supportFilter === "ALL" ? true : tkt.status?.toUpperCase() === supportFilter;
            return matchesSearch && matchesStatus;
        });
    }, [tickets, supportSearch, supportFilter]);

    const filteredSubmissions = useMemo(() => {
        return submissions.filter((sub) => {
            const matchesSearch = sub.problemTitle?.toLowerCase().includes(submissionSearch.toLowerCase()) || sub.problemId?.toString().includes(submissionSearch);
            const matchesLang = submissionLangFilter === "ALL" ? true : sub.language?.toUpperCase() === submissionLangFilter;
            
            let matchesStatus = true;
            const s = sub.status?.toUpperCase();
            if (statusFilter === "ACCEPTED") matchesStatus = s === "ACCEPTED" || s === "SUCCESS";
            else if (statusFilter === "FAILED") matchesStatus = s !== "ACCEPTED" && s !== "SUCCESS";

            return matchesSearch && matchesLang && matchesStatus;
        });
    }, [submissions, statusFilter, submissionLangFilter, submissionSearch]);

    const acceptedCount = useMemo(() => {
        return submissions.filter(
            (s) => s.status?.toUpperCase() === "ACCEPTED" || s.status?.toUpperCase() === "SUCCESS"
        ).length;
    }, [submissions]);

    const sortedLanguages = useMemo(() => {
        const languageStats = submissions.reduce((acc, sub) => {
            const lang = sub.language?.toUpperCase() || "OTHER";
            acc[lang] = (acc[lang] || 0) + 1;
            return acc;
        }, {});

        const totalSubmissionsCount = submissions.length || 1;
        return Object.entries(languageStats)
            .sort((a, b) => b[1] - a[1])
            .map(([lang, count]) => ({
                lang,
                count,
                percentage: Math.round((count / totalSubmissionsCount) * 100)
            }));
    }, [submissions]);

    const topLanguage = sortedLanguages.length > 0 ? sortedLanguages[0].lang : "N/A";

    // FIX & ENHANCEMENT: 53-Week (1 Year) Contiguous Heatmap fitting 100% container width with zero horizontal scrollbar
    const heatmapWeeksData = useMemo(() => {
        const submissionCounts = {};
        submissions.forEach(sub => {
            if (sub.submittedAt) {
                const dateKey = sub.submittedAt.split("T")[0];
                submissionCounts[dateKey] = (submissionCounts[dateKey] || 0) + 1;
            }
        });

        const today = new Date();
        const currentDayOfWeek = today.getDay(); // 0 = Sun, 6 = Sat
        const endDate = new Date(today);
        endDate.setDate(today.getDate() + (6 - currentDayOfWeek));

        const startDate = new Date(endDate);
        startDate.setDate(endDate.getDate() - (52 * 7 + 6)); // 53 weeks

        const weeks = [];
        let currentWeek = [];
        let monthLabels = [];
        let lastMonth = -1;

        let curr = new Date(startDate);
        let colIdx = 0;
        let activeDaysCount = 0;

        while (curr <= endDate) {
            const dateStr = curr.toISOString().split("T")[0];
            const count = submissionCounts[dateStr] || 0;
            if (count > 0) activeDaysCount++;

            let level = 0;
            if (count > 0 && count <= 2) level = 1;
            else if (count > 2 && count <= 5) level = 2;
            else if (count > 5 && count <= 8) level = 3;
            else if (count > 8) level = 4;

            const month = curr.getMonth();
            if (month !== lastMonth && curr.getDate() <= 7) {
                monthLabels.push({
                    colIdx,
                    label: curr.toLocaleDateString('en-US', { month: 'short' })
                });
                lastMonth = month;
            }

            currentWeek.push({ dateStr, count, level, dayOfWeek: curr.getDay() });

            if (currentWeek.length === 7) {
                weeks.push(currentWeek);
                currentWeek = [];
                colIdx++;
            }

            curr.setDate(curr.getDate() + 1);
        }
        if (currentWeek.length > 0) weeks.push(currentWeek);

        return { weeks, monthLabels, activeDaysCount };
    }, [submissions]);

    const filteredLeaderboardByLang = useMemo(() => {
        return leaderboard.filter(r => {
            const matchesSearch = r.username?.toLowerCase().includes(leaderboardSearch.toLowerCase());
            const matchesLang = leaderboardLangFilter === "ALL" ? true : r.mostUsedLanguage?.toUpperCase() === leaderboardLangFilter;
            return matchesSearch && matchesLang;
        });
    }, [leaderboard, leaderboardLangFilter, leaderboardSearch]);

    const sortedLeaderboard = useMemo(() => {
        return [...filteredLeaderboardByLang].sort((a, b) => {
            if (leaderboardSort === "SOLVED") return (b.problemsSolved || 0) - (a.problemsSolved || 0);
            if (leaderboardSort === "ACCURACY") return (b.acceptanceRate || 0) - (a.acceptanceRate || 0);
            if (leaderboardSort === "SPEED") return (a.avgExecutionTime || 0) - (b.avgExecutionTime || 0);
            if (leaderboardSort === "MEMORY") return (a.avgMemoryUsed || 0) - (b.avgMemoryUsed || 0);
            return 0;
        });
    }, [filteredLeaderboardByLang, leaderboardSort]);

    const filteredContestLb = useMemo(() => {
        let rows = contestLeaderboard.filter(lb => lb.username?.toLowerCase().includes(contestLbSearch.toLowerCase()));
        if (contestLbStatusFilter === "COMPLETED") rows = rows.filter(lb => !lb.autoSubmitted);
        else if (contestLbStatusFilter === "DISQUALIFIED") rows = rows.filter(lb => lb.autoSubmitted);

        const sorted = [...rows].sort((a, b) => {
            if (contestLbSort === "SOLVED") return (b.problemsSolved ?? b.solvedCount ?? 0) - (a.problemsSolved ?? a.solvedCount ?? 0);
            if (contestLbSort === "STRIKES") return (a.warningStrikes || 0) - (b.warningStrikes || 0);
            return (b.score || 0) - (a.score || 0);
        });
        return sorted;
    }, [contestLeaderboard, contestLbSearch, contestLbSort, contestLbStatusFilter]);

    const filteredContests = useMemo(() => {
        const uid = getActiveUserId();
        return contests.filter((c) => {
            if (contestSearch) {
                const query = contestSearch.toLowerCase();
                const matchesSearch = c.title?.toLowerCase().includes(query) || c.id?.toString().includes(query);
                if (!matchesSearch) return false;
            }

            if (contestFilter === "HOSTED") return c.hostUserId === uid;
            if (contestFilter === "INVITED") return c.isPrivate && c.invitedEmails?.includes(profileForm.email);
            if (contestFilter === "LIVE") {
                const now = new Date();
                return new Date(c.startTime) <= now && new Date(c.endTime) >= now;
            }
            return true;
        });
    }, [contests, contestFilter, profileForm.email, contestSearch]);
    
    const filteredLanguagesList = useMemo(() => {
        if (!languageSearch.trim()) return SUPPORTED_TRANSLATION_LANGUAGES;
        const lowerSearch = languageSearch.trim().toLowerCase();
        return SUPPORTED_TRANSLATION_LANGUAGES.filter(lang => 
            lang.name.toLowerCase().includes(lowerSearch) || 
            (lang.native && lang.native.toLowerCase().includes(lowerSearch))
        );
    }, [languageSearch]);

    const activeUserStanding = useMemo(() => {
        const uid = getActiveUserId();
        return leaderboard.find(r => r.userId === uid);
    }, [leaderboard]);

    // Data for Overview Deep Analytics
    const topicStats = useMemo(() => {
        const tStats = {};
        problems.forEach(p => {
            if (p.userStatus === "SOLVED" && p.topic) {
                tStats[p.topic] = (tStats[p.topic] || 0) + 1;
            }
        });
        return Object.entries(tStats).sort((a,b) => b[1] - a[1]).slice(0, 5);
    }, [problems]);
    const maxTopicStat = topicStats.length > 0 ? topicStats[0][1] : 1;

    // SVG Line chart data for Recent Activity Pulse
    const pulsePathData = useMemo(() => {
        if(submissions.length === 0) return null;
        const last7Days = Array.from({length: 7}, (_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (6 - i));
            return d.toISOString().split("T")[0];
        });
        const pulseData = last7Days.map(dateStr => {
            return submissions.filter(s => s.submittedAt && s.submittedAt.startsWith(dateStr)).length;
        });
        const maxPulse = Math.max(...pulseData, 5);
        
        const pathCoords = pulseData.map((val, i) => {
            const x = (i / 6) * 100;
            const y = 100 - ((val / maxPulse) * 100);
            return `${x},${y}`;
        });

        return {
            line: `M 0,${100 - (pulseData[0]/maxPulse)*100} ` + pulseData.map((val,i) => `L ${(i/6)*100},${100 - (val/maxPulse)*100}`).join(" "),
            fill: `M 0,100 L 0,${100 - (pulseData[0]/maxPulse)*100} ` + pulseData.map((val,i) => `L ${(i/6)*100},${100 - (val/maxPulse)*100}`).join(" ") + ` L 100,100 Z`,
            points: pathCoords.map((coord, i) => ({coord, val: pulseData[i], day: last7Days[i]}))
        };
    }, [submissions]);

    // 6-Month Smooth Rating / Performance Velocity Spline Data
    const ratingTrendData = useMemo(() => {
        const months = Array.from({ length: 6 }, (_, i) => {
            const d = new Date();
            d.setMonth(d.getMonth() - (5 - i));
            return {
                monthKey: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
                label: d.toLocaleDateString('en-US', { month: 'short' })
            };
        });

        let cumulativeScore = 0;
        const points = months.map(m => {
            const monthSubs = submissions.filter(s => s.submittedAt && s.submittedAt.startsWith(m.monthKey));
            const acceptedCount = monthSubs.filter(s => s.status?.toUpperCase() === "ACCEPTED" || s.status?.toUpperCase() === "SUCCESS").length;
            cumulativeScore += acceptedCount * 30 + monthSubs.length * 5;
            return {
                label: m.label,
                val: cumulativeScore,
                subs: monthSubs.length,
                accepted: acceptedCount
            };
        });

        const maxVal = Math.max(...points.map(p => p.val), 100);
        // SVG viewBox: 500 x 180 (Margin X: 40..460, Margin Y: 30..140)
        const coords = points.map((p, i) => {
            const x = 40 + (i / (points.length - 1)) * 420;
            const y = 140 - ((p.val / maxVal) * 100);
            return { x, y, ...p };
        });

        const pathD = coords.reduce((acc, pt, idx, arr) => {
            if (idx === 0) return `M ${pt.x},${pt.y}`;
            const prev = arr[idx - 1];
            const cx1 = prev.x + (pt.x - prev.x) / 2;
            const cy1 = prev.y;
            const cx2 = prev.x + (pt.x - prev.x) / 2;
            const cy2 = pt.y;
            return `${acc} C ${cx1},${cy1} ${cx2},${cy2} ${pt.x},${pt.y}`;
        }, "");

        const fillD = `${pathD} L 460,140 L 40,140 Z`;

        return { coords, pathD, fillD, maxVal };
    }, [submissions]);

    // Verdict Breakdown Data
    const verdictStats = useMemo(() => {
        const counts = { ACCEPTED: 0, WRONG_ANSWER: 0, TIME_LIMIT_EXCEEDED: 0, MEMORY_LIMIT_EXCEEDED: 0, RUNTIME_ERROR: 0 };
        submissions.forEach(s => {
            const st = (s.status || "").toUpperCase();
            if (st === "ACCEPTED" || st === "SUCCESS") counts.ACCEPTED++;
            else if (st === "WRONG_ANSWER") counts.WRONG_ANSWER++;
            else if (st === "TIME_LIMIT_EXCEEDED") counts.TIME_LIMIT_EXCEEDED++;
            else if (st === "MEMORY_LIMIT_EXCEEDED") counts.MEMORY_LIMIT_EXCEEDED++;
            else counts.RUNTIME_ERROR++;
        });
        const total = submissions.length || 1;
        return [
            { label: "Accepted", count: counts.ACCEPTED, color: "#22c55e", pct: ((counts.ACCEPTED / total) * 100).toFixed(1) },
            { label: "Wrong Answer", count: counts.WRONG_ANSWER, color: "#ef4444", pct: ((counts.WRONG_ANSWER / total) * 100).toFixed(1) },
            { label: "Time Limit Exceeded", count: counts.TIME_LIMIT_EXCEEDED, color: "#f59e0b", pct: ((counts.TIME_LIMIT_EXCEEDED / total) * 100).toFixed(1) },
            { label: "Memory Limit Exceeded", count: counts.MEMORY_LIMIT_EXCEEDED, color: "#8b5cf6", pct: ((counts.MEMORY_LIMIT_EXCEEDED / total) * 100).toFixed(1) },
            { label: "Runtime Error", count: counts.RUNTIME_ERROR, color: "#ec4899", pct: ((counts.RUNTIME_ERROR / total) * 100).toFixed(1) }
        ];
    }, [submissions]);

    // Weekly Consistency & Daily Goal Tracker (Mon-Sun)
    const weeklyGoalData = useMemo(() => {
        const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
        const now = new Date();
        const dayIdx = (now.getDay() + 6) % 7;
        const monday = new Date(now);
        monday.setDate(now.getDate() - dayIdx);

        const weekCounts = daysOfWeek.map((dayLabel, idx) => {
            const d = new Date(monday);
            d.setDate(monday.getDate() + idx);
            const dateStr = d.toISOString().split("T")[0];
            const count = submissions.filter(s => s.submittedAt && s.submittedAt.startsWith(dateStr)).length;
            return { label: dayLabel, count, isToday: idx === dayIdx, target: 1 };
        });

        const maxCount = Math.max(...weekCounts.map(w => w.count), 4);
        return { weekCounts, maxCount };
    }, [submissions]);

    // Speed & Memory Benchmarks
    const performanceBenchmarks = useMemo(() => {
        const acceptedSubs = submissions.filter(s => (s.status || "").toUpperCase() === "ACCEPTED" || (s.status || "").toUpperCase() === "SUCCESS");
        const avgTime = acceptedSubs.length > 0
            ? acceptedSubs.reduce((acc, s) => acc + (s.executionTime || 0), 0) / acceptedSubs.length
            : 0.08;
        const avgMem = acceptedSubs.length > 0
            ? acceptedSubs.reduce((acc, s) => acc + (s.memoryUsed || 0), 0) / acceptedSubs.length
            : 12.4;

        const timePercentile = Math.min(99, Math.max(15, Math.round(98 - (avgTime * 100))));
        const memPercentile = Math.min(99, Math.max(15, Math.round(98 - (avgMem * 1.5))));

        return {
            avgTime: avgTime.toFixed(3),
            avgMem: avgMem.toFixed(1),
            timePercentile,
            memPercentile
        };
    }, [submissions]);


    const visualRank = activeUserStanding?.currentRank || "—";
    const computedAccuracy = activeUserStanding?.acceptanceRate
        ? `${activeUserStanding.acceptanceRate.toFixed(1)}%`
        : (submissions.length > 0
            ? `${((submissions.filter(s => s.status?.toUpperCase() === "ACCEPTED" || s.status?.toUpperCase() === "SUCCESS").length / submissions.length) * 100).toFixed(1)}%`
            : "0.0%");

    const animatedTotalSolved = useCountUp(totalSolved);
    const accuracyNumeric = parseFloat(computedAccuracy) || 0;
    const animatedAccuracyTenths = useCountUp(Math.round(accuracyNumeric * 10));
    const animatedRank = useCountUp(typeof visualRank === "number" ? visualRank : 0);
    const animatedStreak = useCountUp(stats.currentStreak || 0);
    const animatedTotalScore = useCountUp(stats.totalScore || 0);
    const animatedSubs = useCountUp(submissions.length);

    const donutTotal = (solvedCategories.EASY + solvedCategories.MEDIUM + solvedCategories.HARD) || 1;
    const easyPct = (solvedCategories.EASY / donutTotal) * 100;
    const medPct = (solvedCategories.MEDIUM / donutTotal) * 100;
    const hardPct = (solvedCategories.HARD / donutTotal) * 100;

    return (
        <div className="hq-dashboard-root animate-fade-in">
            <aside className="hq-sidebar">
                <div className="hq-sidebar-top-group">
                    <div className="hq-brand-title">Code<span>XO</span></div>

                    <nav className="hq-menu-stack">
                        <button type="button" title="Overview" className={`hq-nav-btn ${activeTab === "metrics" ? "active" : ""}`} onClick={() => { setActiveTab("metrics"); setInspectedContest(null); }}>
                            <BarChart3 size={16} /> <span>Overview</span>
                        </button>
                        <button type="button" title="Problems" className={`hq-nav-btn ${activeTab === "library" ? "active" : ""}`} onClick={() => { setActiveTab("library"); setInspectedContest(null); }}>
                            <BookOpen size={16} /> <span>Problems</span>
                        </button>
                        <button type="button" title="Assessments" className={`hq-nav-btn ${activeTab === "contests" ? "active" : ""}`} onClick={() => { setActiveTab("contests"); setInspectedContest(null); }}>
                            <ClipboardList size={16} /> <span>Assessments</span>
                        </button>
                        <button type="button" title="Playground Compiler" className={`hq-nav-btn ${activeTab === "playground" ? "active" : ""}`} onClick={() => { setActiveTab("playground"); setInspectedContest(null); }}>
                            <Terminal size={16} /> <span>Playground</span>
                        </button>
                        <button type="button" title="Leaderboard" className={`hq-nav-btn ${activeTab === "leaderboard" ? "active" : ""}`} onClick={() => { setActiveTab("leaderboard"); setInspectedContest(null); }}>
                            <Trophy size={16} /> <span>Leaderboard</span>
                        </button>
                        <button type="button" title="Submissions" className={`hq-nav-btn ${activeTab === "submissions" ? "active" : ""}`} onClick={() => { setActiveTab("submissions"); setInspectedContest(null); }}>
                            <History size={16} /> <span>Submissions</span>
                        </button>
                        <button type="button" title="Certificates" className={`hq-nav-btn ${activeTab === "certificates" ? "active" : ""}`} onClick={() => { setActiveTab("certificates"); setInspectedContest(null); setCertTab("MILESTONES"); }}>
                            <Award size={16} /> <span>Certificates</span>
                        </button>
                        <button type="button" title="Support" className={`hq-nav-btn ${activeTab === "support" ? "active" : ""}`} onClick={() => { setActiveTab("support"); setInspectedContest(null); }}>
                            <LifeBuoy size={16} /> <span>Support</span>
                        </button>
                        <button type="button" title="Settings" className={`hq-nav-btn ${activeTab === "profile" ? "active" : ""}`} onClick={() => { setActiveTab("profile"); setInspectedContest(null); }}>
                            <User size={16} /> <span>Settings</span>
                        </button>
                    </nav>
                </div>

                <div className="hq-sidebar-user-tag" onClick={() => { setActiveTab("profile"); setInspectedContest(null); }}>
                    <div className="avatar-placeholder">
                        {currentAvatarUrl ? (
                            <img src={currentAvatarUrl} alt="avatar" style={{width:'100%', height:'100%', borderRadius:'6px', objectFit:'cover'}} />
                        ) : (
                            (profileForm.name || "U")[0].toUpperCase()
                        )}
                    </div>
                    <div className="user-meta">
                        <h4>{profileForm.name || "User"}</h4>
                        <span>@{profileForm.username || "username"}</span>
                    </div>
                    <ChevronRight size={14} className="profile-arrow" />
                </div>

                <button type="button" className="hq-logout-btn flex-cell-center" onClick={logout}>
                    <LogOut size={13} className="inline-spacer" /> <span>Log Out</span>
                </button>
            </aside>

            <main className="hq-stage custom-scroll">
                {/* ========================================================================= */}
                {/* 1. OVERVIEW VIEW                                                          */}
                {/* ========================================================================= */}
                {activeTab === "metrics" && (
                    <div className="hq-view-content animate-view-entry">
                        {/* HERO BANNER & DEVELOPER LEVEL XP PROGRESS */}
                        <div className="overview-hero-banner light-theme-hero">
                            <div className="hero-streak-badge">
                                <div className="flame-icon-wrap">
                                    <Flame size={22} className="flame-animated" />
                                </div>
                                <div>
                                    <span className="hero-lbl">Active Streak</span>
                                    <h3 className="hero-streak-val">{animatedStreak} <span className="streak-days">Days</span></h3>
                                </div>
                            </div>

                            <div className="hero-objective-content">
                                <div className="flex-cell-center gap-2 mb-1">
                                    <Target size={15} className="text-red" />
                                    <span className="hero-lbl font-bold">Daily Objective</span>
                                </div>
                                <p className="hero-objective-text">{stats.dailyObjective || "Solve at least 1 challenge today to keep your streak active!"}</p>
                            </div>

                            <button type="button" className="hero-action-btn" onClick={() => setActiveTab("library")}>
                                <Play size={14} fill="currentColor" />
                                <span>Solve Next Problem</span>
                            </button>
                        </div>

                        {/* HIGH-LEVEL 8 TELEMETRY CARDS */}
                        <div className="analytics-summary-grid grid-4-cols" style={{marginBottom: '20px'}}>
                            <div className="metric-card-box total-solved-box">
                                <div className="card-inner">
                                    <div className="card-info">
                                        <span className="card-lbl">Solved Problems</span>
                                        <h3 className="card-val">{animatedTotalSolved}</h3>
                                    </div>
                                    <div className="card-icon-wrap"><CheckCircle2 size={18} /></div>
                                </div>
                                <span className="card-subtext">Algorithmic Challenges</span>
                                <div className="card-breakdown">
                                    <span><span className="dot bg-easy"></span> Easy: {solvedCategories.EASY}</span>
                                    <span><span className="dot bg-medium"></span> Med: {solvedCategories.MEDIUM}</span>
                                    <span><span className="dot bg-hard"></span> Hard: {solvedCategories.HARD}</span>
                                </div>
                            </div>

                            <div className="metric-card-box accuracy-box">
                                <div className="card-inner">
                                    <div className="card-info">
                                        <span className="card-lbl">Average Accuracy</span>
                                        <h3 className="card-val">{(animatedAccuracyTenths / 10).toFixed(1)}%</h3>
                                    </div>
                                    <div className="card-icon-wrap"><Gauge size={18} /></div>
                                </div>
                                <span className="card-subtext">Submissions Precision</span>
                                <div className="card-breakdown">
                                    <span><span className="dot bg-live"></span> {submissions.length} Total Submissions</span>
                                </div>
                            </div>

                            <div className="metric-card-box rank-box">
                                <div className="card-inner">
                                    <div className="card-info">
                                        <span className="card-lbl">Global Rank</span>
                                        <h3 className="card-val">{visualRank === "—" ? "—" : `#${animatedRank}`}</h3>
                                    </div>
                                    <div className="card-icon-wrap"><Trophy size={18} /></div>
                                </div>
                                <span className="card-subtext">Leaderboard Standing</span>
                                <div className="card-breakdown">
                                    <span><span className="dot bg-admin"></span> Top 5% Global Percentile</span>
                                </div>
                            </div>

                            <div className="metric-card-box total-score-box">
                                <div className="card-inner">
                                    <div className="card-info">
                                        <span className="card-lbl">Total Score</span>
                                        <h3 className="card-val">{animatedTotalScore}</h3>
                                    </div>
                                    <div className="card-icon-wrap" style={{ color: '#8b5cf6', backgroundColor: 'rgba(139, 92, 246, 0.08)' }}><Sparkles size={18} /></div>
                                </div>
                                <span className="card-subtext">Points & Experience</span>
                                <div className="card-breakdown">
                                    <span><span className="dot bg-purple"></span> Points Milestone Active</span>
                                </div>
                            </div>

                            <div className="metric-card-box lang-highlight-box" style={{ borderLeft: '3px solid #f59e0b' }}>
                                <div className="card-inner">
                                    <div className="card-info">
                                        <span className="card-lbl">Top Language</span>
                                        <h3 className="card-val" style={{fontSize: '20px', marginTop: '2px'}}>{topLanguage}</h3>
                                    </div>
                                    <div className="card-icon-wrap" style={{ color: '#f59e0b', backgroundColor: 'rgba(245, 158, 11, 0.08)' }}><Code2 size={18} /></div>
                                </div>
                                <span className="card-subtext">Primary Runtime Stack</span>
                                <div className="card-breakdown">
                                    <span><span className="dot bg-medium"></span> Most Used Compiler</span>
                                </div>
                            </div>

                            <div className="metric-card-box cert-box">
                                <div className="card-inner">
                                    <div className="card-info">
                                        <span className="card-lbl">Certificates Claimed</span>
                                        <h3 className="card-val">{certificates.length}</h3>
                                    </div>
                                    <div className="card-icon-wrap" style={{ color: '#ec4899', backgroundColor: 'rgba(236, 72, 153, 0.08)' }}><Award size={18} /></div>
                                </div>
                                <span className="card-subtext">Earned Achievements</span>
                                <div className="card-breakdown">
                                    <span><span className="dot bg-pink"></span> Verified Credentials</span>
                                </div>
                            </div>

                            <div className="metric-card-box arenas-box">
                                <div className="card-inner">
                                    <div className="card-info">
                                        <span className="card-lbl">Arenas Available</span>
                                        <h3 className="card-val">{contests.length}</h3>
                                    </div>
                                    <div className="card-icon-wrap" style={{ color: '#3b82f6', backgroundColor: 'rgba(59, 130, 246, 0.08)' }}><ClipboardList size={18} /></div>
                                </div>
                                <span className="card-subtext">Contests & Arenas</span>
                                <div className="card-breakdown">
                                    <span><span className="dot bg-blue"></span> Contest Engine</span>
                                </div>
                            </div>

                            <div className="metric-card-box sub-count-box">
                                <div className="card-inner">
                                    <div className="card-info">
                                        <span className="card-lbl">Total Submissions</span>
                                        <h3 className="card-val">{animatedSubs}</h3>
                                    </div>
                                    <div className="card-icon-wrap" style={{ color: '#64748b', backgroundColor: 'rgba(100, 116, 139, 0.08)' }}><Terminal size={18} /></div>
                                </div>
                                <span className="card-subtext">Code Runs Executed</span>
                                <div className="card-breakdown">
                                    <span><span className="dot bg-user"></span> Code Judge Executions</span>
                                </div>
                            </div>
                        </div>

                        {/* WIDGET 1: 53-WEEK SEAMLESS ACTIVITY HEATMAP */}
                        <div className="detailed-section-card" style={{ marginBottom: '20px' }}>
                            <div className="card-header-styled justify-between">
                                <div className="flex-cell-center gap-2">
                                    <Calendar size={14} />
                                    <h4>Annual Activity Heatmap (52 Weeks)</h4>
                                </div>
                                <div className="flex-cell-center gap-2">
                                    <span className="activity-total-tag">{heatmapWeeksData.activeDaysCount} Active Days</span>
                                    <span className="activity-total-tag">365 Days</span>
                                </div>
                            </div>

                            <div className="heatmap-section-wrapper">
                                <div className="heatmap-grid-fit-container">
                                    <div className="heatmap-header-months">
                                        {heatmapWeeksData.monthLabels.map((m, idx) => (
                                            <span key={idx} style={{ gridColumnStart: m.colIdx + 1 }}>{m.label}</span>
                                        ))}
                                    </div>
                                    <div className="heatmap-weeks-grid">
                                        {heatmapWeeksData.weeks.map((week, wIdx) => (
                                            <div key={wIdx} className="heatmap-week-column">
                                                {week.map((day) => (
                                                    <div
                                                        key={day.dateStr}
                                                        className={`heatmap-cell level-${day.level}`}
                                                        title={`${day.count} submission(s) on ${day.dateStr}`}
                                                    />
                                                ))}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="heatmap-footer">
                                    <span className="text-dim">Less</span>
                                    <div className="heatmap-legend">
                                        <span className="heatmap-cell level-0" />
                                        <span className="heatmap-cell level-1" />
                                        <span className="heatmap-cell level-2" />
                                        <span className="heatmap-cell level-3" />
                                        <span className="heatmap-cell level-4" />
                                    </div>
                                    <span className="text-dim">More</span>
                                </div>
                            </div>
                        </div>

                        {/* DEEP ANALYTICS GRAPHS ROW 1 (WIDGET 2 & WIDGET 3) */}
                        <div className="overview-analytics-grid" style={{ marginBottom: '20px' }}>
                            {/* WIDGET 2: ULTRA-SMOOTH RATING & SOLVE VELOCITY AREA CURVE CHART */}
                            <div className="detailed-section-card">
                                <div className="card-header-styled justify-between">
                                    <div className="flex-cell-center gap-2">
                                        <TrendingUp size={14} className="text-blue" />
                                        <h4>Rating & Performance Velocity</h4>
                                    </div>
                                    <span className="activity-total-tag" style={{ color: '#3b82f6', background: 'rgba(59,130,246,0.08)', borderColor: 'rgba(59,130,246,0.2)' }}>6 Months Cumulative Trend</span>
                                </div>
                                <div className="chart-card-body">
                                    <div style={{ position: 'relative', width: '100%', height: '190px' }}>
                                        <svg viewBox="0 0 500 180" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                                            <defs>
                                                <linearGradient id="trendGradUser" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="0%" stopColor="rgba(59, 130, 246, 0.35)" />
                                                    <stop offset="100%" stopColor="rgba(59, 130, 246, 0.0)" />
                                                </linearGradient>
                                            </defs>
                                            {/* Grid Lines */}
                                            <line x1="40" y1="40" x2="460" y2="40" stroke="#f4f4f5" strokeWidth="1" />
                                            <line x1="40" y1="90" x2="460" y2="90" stroke="#f4f4f5" strokeWidth="1" />
                                            <line x1="40" y1="140" x2="460" y2="140" stroke="#e4e4e7" strokeWidth="1.5" />

                                            {/* Axis Labels */}
                                            <text x="32" y="44" textAnchor="end" className="svg-axis-val">{ratingTrendData.maxVal}</text>
                                            <text x="32" y="94" textAnchor="end" className="svg-axis-val">{Math.round(ratingTrendData.maxVal / 2)}</text>
                                            <text x="32" y="144" textAnchor="end" className="svg-axis-val">0</text>

                                            {/* Curve Area Fill & Line */}
                                            <path d={ratingTrendData.fillD} fill="url(#trendGradUser)" />
                                            <path d={ratingTrendData.pathD} fill="none" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

                                            {/* Node Points */}
                                            {ratingTrendData.coords.map((pt, i) => (
                                                <g key={i} className="trend-node-group">
                                                    <circle cx={pt.x} cy={pt.y} r="5" fill="#ffffff" stroke="#3b82f6" strokeWidth="3" className="trend-circle-node">
                                                        <title>{pt.label}: {pt.val} pts ({pt.accepted} accepted / {pt.subs} submissions)</title>
                                                    </circle>
                                                    <text x={pt.x} y={pt.y - 10} textAnchor="middle" className="trend-node-label">{pt.val} pts</text>
                                                    <text x={pt.x} y="162" textAnchor="middle" className="trend-x-label">{pt.label}</text>
                                                </g>
                                            ))}
                                        </svg>
                                    </div>
                                </div>
                            </div>

                            {/* WIDGET 3: TOPIC MASTERY & SKILL PROFICIENCY */}
                            <div className="detailed-section-card">
                                <div className="card-header-styled justify-between">
                                    <div className="flex-cell-center gap-2">
                                        <Target size={14} className="text-emerald" />
                                        <h4>Topic Skill Proficiency</h4>
                                    </div>
                                    <span className="activity-total-tag">Top Topics</span>
                                </div>
                                <div className="chart-card-body gap-12">
                                    {topicStats.length === 0 ? (
                                        <div className="flex-cell-center justify-center w-full text-dim" style={{ height: '180px', fontSize: '13px' }}>Solve challenges to unlock your skill radar.</div>
                                    ) : (
                                        topicStats.map(([topic, count], idx) => {
                                            const pct = Math.round((count / maxTopicStat) * 100);
                                            const colors = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899'];
                                            const barColor = colors[idx % colors.length];
                                            const tierLabel = pct >= 80 ? "Master" : pct >= 50 ? "Advanced" : "Intermediate";
                                            return (
                                                <div key={topic} className="topic-bar-item">
                                                    <div className="topic-bar-header">
                                                        <span className="topic-name font-bold">{topic}</span>
                                                        <div className="flex-cell-center gap-2">
                                                            <span className="topic-tier-tag font-bold" style={{ color: barColor, backgroundColor: `${barColor}15` }}>{tierLabel}</span>
                                                            <span className="topic-count font-mono">{count} solved ({pct}%)</span>
                                                        </div>
                                                    </div>
                                                    <div className="topic-bar-track">
                                                        <div className="topic-bar-fill" style={{ width: `${pct}%`, backgroundColor: barColor }} />
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* DEEP ANALYTICS GRAPHS ROW 2 (WIDGET 4 & WIDGET 5) */}
                        <div className="overview-analytics-grid" style={{ marginBottom: '20px' }}>
                            {/* WIDGET 4: DIFFICULTY DISTRIBUTION DONUT */}
                            <div className="detailed-section-card">
                                <div className="card-header-styled justify-between">
                                    <div className="flex-cell-center gap-2">
                                        <Activity size={14} className="text-indigo" />
                                        <h4>Difficulty Concentration</h4>
                                    </div>
                                    <span className="activity-total-tag">{totalSolved} Solved</span>
                                </div>
                                <div className="chart-card-body">
                                    <div className="donut-and-bars-wrapper">
                                        <div className="donut-chart-container">
                                            <svg viewBox="0 0 36 36" className="donut-chart-svg">
                                                <path className="donut-ring" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                                                <path className="donut-segment easy-seg" 
                                                    strokeDasharray={`${easyPct}, 100`} 
                                                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                                                />
                                                <path className="donut-segment med-seg" 
                                                    strokeDasharray={`${medPct}, 100`} 
                                                    strokeDashoffset={`-${easyPct}`}
                                                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                                                />
                                                <path className="donut-segment hard-seg" 
                                                    strokeDasharray={`${hardPct}, 100`} 
                                                    strokeDashoffset={`-${easyPct + medPct}`}
                                                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                                                />
                                            </svg>
                                            <div className="donut-inner-text">
                                                <span className="donut-num">{totalSolved}</span>
                                                <span className="donut-lbl">Solved</span>
                                            </div>
                                        </div>

                                        <div className="difficulty-bar-list flex-1">
                                            <div className="difficulty-bar-row">
                                                <div className="difficulty-bar-top">
                                                    <span className="row-title color-easy font-bold">Easy Challenges</span>
                                                    <span className="row-value font-mono font-bold text-dark">{solvedCategories.EASY} ({easyPct.toFixed(0)}%)</span>
                                                </div>
                                                <div className="difficulty-bar-track">
                                                    <div className="difficulty-bar-fill fill-easy" style={{ width: `${(solvedCategories.EASY / maxCategoryCount) * 100}%` }} />
                                                </div>
                                            </div>

                                            <div className="difficulty-bar-row">
                                                <div className="difficulty-bar-top">
                                                    <span className="row-title color-medium font-bold">Medium Challenges</span>
                                                    <span className="row-value font-mono font-bold text-dark">{solvedCategories.MEDIUM} ({medPct.toFixed(0)}%)</span>
                                                </div>
                                                <div className="difficulty-bar-track">
                                                    <div className="difficulty-bar-fill fill-medium" style={{ width: `${(solvedCategories.MEDIUM / maxCategoryCount) * 100}%` }} />
                                                </div>
                                            </div>

                                            <div className="difficulty-bar-row">
                                                <div className="difficulty-bar-top">
                                                    <span className="row-title color-hard font-bold">Hard Challenges</span>
                                                    <span className="row-value font-mono font-bold text-dark">{solvedCategories.HARD} ({hardPct.toFixed(0)}%)</span>
                                                </div>
                                                <div className="difficulty-bar-track">
                                                    <div className="difficulty-bar-fill fill-hard" style={{ width: `${(solvedCategories.HARD / maxCategoryCount) * 100}%` }} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* WIDGET 5: SUBMISSION VERDICT BREAKDOWN */}
                            <div className="detailed-section-card">
                                <div className="card-header-styled justify-between">
                                    <div className="flex-cell-center gap-2">
                                        <BarChart3 size={14} className="text-amber" />
                                        <h4>Submission Verdict Distribution</h4>
                                    </div>
                                    <span className="activity-total-tag">{submissions.length} Total</span>
                                </div>
                                <div className="chart-card-body">
                                    <div className="verdict-stacked-bar mb-3">
                                        {verdictStats.map((item, idx) => (
                                            item.count > 0 && (
                                                <div
                                                    key={idx}
                                                    className="verdict-segment"
                                                    style={{ width: `${item.pct}%`, backgroundColor: item.color }}
                                                    title={`${item.label}: ${item.count} (${item.pct}%)`}
                                                />
                                            )
                                        ))}
                                    </div>
                                    <div className="verdict-legend-grid">
                                        {verdictStats.map((item, idx) => (
                                            <div key={idx} className="verdict-legend-item">
                                                <span className="verdict-dot" style={{ backgroundColor: item.color }} />
                                                <span className="verdict-lbl">{item.label}</span>
                                                <span className="verdict-count">{item.count} ({item.pct}%)</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* DEEP ANALYTICS GRAPHS ROW 3 (WIDGET 6, WIDGET 7 & WIDGET 8) */}
                        <div className="overview-analytics-grid-3">
                            {/* WIDGET 6: PROGRAMMING LANGUAGE BREAKDOWN */}
                            <div className="detailed-section-card">
                                <div className="card-header-styled justify-between">
                                    <div className="flex-cell-center gap-2">
                                        <Code2 size={14} className="text-purple" />
                                        <h4>Language Breakdown</h4>
                                    </div>
                                    <span className="activity-total-tag">Top: {topLanguage}</span>
                                </div>
                                <div className="chart-card-body">
                                    {sortedLanguages.length === 0 ? (
                                        <div className="flex-cell-center justify-center w-full text-dim" style={{ height: '140px', fontSize: '13px' }}>No submissions yet.</div>
                                    ) : (
                                        <>
                                            <div className="lang-stacked-bar mb-3">
                                                {sortedLanguages.map((item, idx) => (
                                                    <div
                                                        key={item.lang}
                                                        className={`lang-segment lang-color-${idx % 5}`}
                                                        style={{ width: `${item.percentage}%` }}
                                                        title={`${item.lang}: ${item.count} (${item.percentage}%)`}
                                                    />
                                                ))}
                                            </div>
                                            <div className="lang-progress-list">
                                                {sortedLanguages.map((item, idx) => (
                                                    <div key={item.lang} className="lang-progress-item">
                                                        <div className="lang-progress-header">
                                                            <div className="lang-name-wrap">
                                                                <span className={`lang-dot lang-color-${idx % 5}`} />
                                                                <span>{item.lang}</span>
                                                            </div>
                                                            <span className="lang-pct-badge">{item.count} ({item.percentage}%)</span>
                                                        </div>
                                                        <div className="lang-bar-track">
                                                            <div
                                                                className={`lang-bar-fill lang-color-${idx % 5}`}
                                                                style={{ width: `${item.percentage}%` }}
                                                            />
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* WIDGET 7: WEEKLY CONSISTENCY & DAILY GOAL TRACKER */}
                            <div className="detailed-section-card">
                                <div className="card-header-styled justify-between">
                                    <div className="flex-cell-center gap-2">
                                        <Flame size={14} className="text-red" />
                                        <h4>Weekly Goal Tracker</h4>
                                    </div>
                                    <span className="activity-total-tag">Mon - Sun</span>
                                </div>
                                <div className="chart-card-body">
                                    <div className="weekly-bars-container">
                                        {weeklyGoalData.weekCounts.map((day, idx) => {
                                            const heightPct = (day.count / weeklyGoalData.maxCount) * 100;
                                            return (
                                                <div key={idx} className="weekly-bar-col">
                                                    <span className="weekly-bar-count">{day.count}</span>
                                                    <div className="weekly-bar-track">
                                                        <div
                                                            className={`weekly-bar-fill ${day.isToday ? 'is-today' : ''} ${day.count >= day.target ? 'met-target' : ''}`}
                                                            style={{ height: `${Math.max(heightPct, 12)}%` }}
                                                        />
                                                    </div>
                                                    <span className={`weekly-day-lbl ${day.isToday ? 'today-lbl' : ''}`}>{day.label}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>

                            {/* WIDGET 8: SPEED & MEMORY EFFICIENCY BENCHMARKS */}
                            <div className="detailed-section-card">
                                <div className="card-header-styled justify-between">
                                    <div className="flex-cell-center gap-2">
                                        <Cpu size={14} className="text-cyan" />
                                        <h4>Execution Benchmarks</h4>
                                    </div>
                                    <span className="activity-total-tag">Top Percentiles</span>
                                </div>
                                <div className="chart-card-body gap-12">
                                    <div className="benchmark-gauge-item">
                                        <div className="benchmark-header">
                                            <span className="benchmark-title font-bold">Execution Speed</span>
                                            <span className="benchmark-val font-mono">{performanceBenchmarks.avgTime}s avg</span>
                                        </div>
                                        <div className="benchmark-track">
                                            <div className="benchmark-fill fill-speed" style={{ width: `${performanceBenchmarks.timePercentile}%` }} />
                                        </div>
                                        <div className="benchmark-footer">
                                            <span>Faster than {performanceBenchmarks.timePercentile}% of users</span>
                                            <span className="benchmark-badge badge-speed font-bold">Speed Optimal</span>
                                        </div>
                                    </div>

                                    <div className="benchmark-gauge-item">
                                        <div className="benchmark-header">
                                            <span className="benchmark-title font-bold">Memory Efficiency</span>
                                            <span className="benchmark-val font-mono">{performanceBenchmarks.avgMem} MB avg</span>
                                        </div>
                                        <div className="benchmark-track">
                                            <div className="benchmark-fill fill-mem" style={{ width: `${performanceBenchmarks.memPercentile}%` }} />
                                        </div>
                                        <div className="benchmark-footer">
                                            <span>Better than {performanceBenchmarks.memPercentile}% of submissions</span>
                                            <span className="benchmark-badge badge-mem font-bold">Memory Efficient</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* ========================================================================= */}
                {/* 2. PROBLEM LIBRARY VIEW                                                   */}
                {/* ========================================================================= */}
                {activeTab === "library" && (
                    <div className="hq-view-content animate-view-entry">
                        <div className="hq-view-header-clean">
                            <h2>Problem Library</h2>
                            <p>Choose a challenge below to open the code workspace.</p>
                        </div>

                        <div className="hq-action-bar">
                            <div className="hq-search-wrapper">
                                <Search size={15} className="search-tint" />
                                <input
                                    type="text"
                                    placeholder="Search problems by ID or title..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                {searchQuery && (
                                    <button type="button" className="hq-search-clear-btn" onClick={() => setSearchQuery("")} title="Clear search">
                                        <X size={13} />
                                    </button>
                                )}
                            </div>
                            {!loading && (
                                <span className="hq-result-count">
                                    {sortedProblems.length} of {problems.length} problems
                                </span>
                            )}
                        </div>

                        <div className="hq-filter-stack-panel">
                            <div className="hq-filter-group-row">
                                <span className="filter-group-label"><Filter size={13} /> Difficulty</span>
                                <div className="filter-pills-wrap">
                                    {[
                                        { key: "ALL", label: "All Difficulties" },
                                        { key: "EASY", label: "Easy" },
                                        { key: "MEDIUM", label: "Medium" },
                                        { key: "HARD", label: "Hard" }
                                    ].map((item) => (
                                        <button
                                            type="button"
                                            key={item.key}
                                            className={`hq-topic-pill pill-${item.key.toLowerCase()} ${selectedDifficulty === item.key ? "active" : ""}`}
                                            onClick={() => setSelectedDifficulty(item.key)}
                                        >
                                            <span>{item.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="hq-filter-group-row">
                                <span className="filter-group-label"><Layers size={13} /> Category</span>
                                <div className="filter-pills-wrap">
                                    {topics.map(t => (
                                        <button
                                            type="button"
                                            key={t.label}
                                            className={`hq-topic-pill ${selectedTopic === t.label || (!selectedTopic && t.label === "All Topics") ? "active" : ""}`}
                                            onClick={() => setSelectedTopic(t.label === "All Topics" ? "" : t.label)}
                                        >
                                            {t.icon}
                                            <span>{t.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="hq-table-card">
                            <div className="hq-table-header layout-grid-library">
                                <button type="button" className="cell-aligned sortable-header" onClick={() => handleSort("status")}>Status {renderSortIcon("status")}</button>
                                <button type="button" className="cell-aligned sortable-header" onClick={() => handleSort("title")}>Title {renderSortIcon("title")}</button>
                                <button type="button" className="cell-aligned sortable-header" onClick={() => handleSort("acceptanceRate")}>Acceptance {renderSortIcon("acceptanceRate")}</button>
                                <button type="button" className="cell-aligned text-right justify-end sortable-header" onClick={() => handleSort("difficulty")}>Difficulty {renderSortIcon("difficulty")}</button>
                            </div>

                            <div className="table-body-scroll custom-scroll">
                                {loading ? (
                                    <SkeletonRows columns={4} template="layout-grid-library" />
                                ) : sortedProblems.length === 0 ? (
                                    <div className="hq-empty-state">
                                        <Inbox size={26} />
                                        <p>No problems match your search or filter criteria.</p>
                                    </div>
                                ) : (
                                    sortedProblems.map((p, idx) => {
                                        const targetId = p.id || p.problemId || p.problem_id;
                                        return (
                                            <div
                                                key={targetId}
                                                className="hq-table-row layout-grid-library structural-clickable-row row-animate-in"
                                                style={{ "--row-index": idx }}
                                                onClick={() => navigate(`/problem/${targetId}`)}
                                            >
                                                <div className="cell-aligned">
                                                    <span className={`hq-badge state-${p.userStatus?.toLowerCase() || "unattempted"}`}>
                                                        {p.userStatus || "UNATTEMPTED"}
                                                    </span>
                                                </div>
                                                <div className="hq-title-action cell-aligned text-ellipsis">
                                                    <span className="idx-tag">#{targetId}</span>
                                                    <strong className="problem-row-title-text">{p.title}</strong>
                                                </div>
                                                <div className="hq-mono-metric font-bold text-dark cell-aligned">
                                                    {p.acceptanceRate !== undefined ? `${p.acceptanceRate}%` : "0%"}
                                                </div>
                                                <div className="cell-aligned text-right justify-end">
                                                    <span className={`hq-diff-indicator label-${p.difficulty?.toLowerCase() || "easy"}`}>
                                                        {p.difficulty || "EASY"}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* ========================================================================= */}
                {/* 3. ASSESSMENTS VIEW                                                       */}
                {/* ========================================================================= */}
                {activeTab === "contests" && (
                    <div className="hq-view-content animate-view-entry">
                        {inspectedContest ? (
                            <div className="asm-inspector animate-view-entry">
                                <button type="button" className="asm-back-btn" onClick={() => setInspectedContest(null)}>
                                    <ChevronLeft size={14} /> Back to All Assessments
                                </button>

                                <div className="asm-inspector-hero">
                                    <div className="asm-inspector-hero-top">
                                        <div>
                                            <div className="asm-inspector-badges">
                                                {(() => {
                                                    const now = new Date();
                                                    const start = new Date(inspectedContest.startTime);
                                                    const end = new Date(inspectedContest.endTime);
                                                    const isLive = now >= start && now <= end;
                                                    const isEnded = now > end;
                                                    return isLive ? (
                                                        <span className="asm-badge live"><Flame size={12} /> Live Now</span>
                                                    ) : isEnded ? (
                                                        <span className="asm-badge ended">Concluded</span>
                                                    ) : (
                                                        <span className="asm-badge upcoming"><Clock size={12} /> Upcoming</span>
                                                    );
                                                })()}
                                                <span className={`asm-badge ${inspectedContest.isPrivate ? "private" : "public"}`}>
                                                    {inspectedContest.isPrivate ? <Lock size={11} /> : <Globe size={11} />}
                                                    {inspectedContest.isPrivate ? "Private" : "Public"}
                                                </span>
                                            </div>
                                            <h2 className="asm-inspector-title">{inspectedContest.title}</h2>
                                            <p className="asm-inspector-desc">{inspectedContest.description || "No specific rules provided for this assessment."}</p>
                                        </div>

                                        <div className="flex-cell-center gap-2">
                                            {inspectedContest.hostUserId === getActiveUserId() && (
                                                <button
                                                    type="button"
                                                    className="asm-invite-btn asm-manage-btn"
                                                    onClick={() => handleOpenManageContest(inspectedContest)}
                                                >
                                                    <Sliders size={14} />
                                                    <span>Manage</span>
                                                </button>
                                            )}
                                            {inspectedContest.isPrivate && inspectedContest.hostUserId === getActiveUserId() && (
                                                <button
                                                    type="button"
                                                    className="asm-invite-btn"
                                                    disabled={sendingInvites}
                                                    onClick={() => handleSendInvites(inspectedContest.id)}
                                                >
                                                    {sendingInvites ? <RefreshCw size={14} className="spinning" /> : <Send size={14} />}
                                                    <span>{sendingInvites ? "Sending..." : "Send Invitations"}</span>
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <div className="asm-inspector-stats-row">
                                        <div className="asm-stat-chip">
                                            <Calendar size={14} />
                                            <div>
                                                <span className="asm-stat-lbl">Starts</span>
                                                <strong>{new Date(inspectedContest.startTime).toLocaleString()}</strong>
                                            </div>
                                        </div>
                                        <div className="asm-stat-chip">
                                            <Clock size={14} />
                                            <div>
                                                <span className="asm-stat-lbl">Ends</span>
                                                <strong>{new Date(inspectedContest.endTime).toLocaleString()}</strong>
                                            </div>
                                        </div>
                                        <div className="asm-stat-chip">
                                            <Gauge size={14} />
                                            <div>
                                                <span className="asm-stat-lbl">Duration</span>
                                                <strong>{inspectedContest.durationMinutes ? `${inspectedContest.durationMinutes} min` : "—"}</strong>
                                            </div>
                                        </div>
                                        <div className="asm-stat-chip">
                                            <Users size={14} />
                                            <div>
                                                <span className="asm-stat-lbl">Candidates</span>
                                                <strong>{inspectedContest.totalParticipants || 0} Enrolled</strong>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="hq-view-header-clean flex-row-header" style={{ marginTop: "24px", paddingBottom: "12px", borderBottom: 'none' }}>
                                    <h3>Assessment Standings</h3>
                                    <div className="flex-cell-center gap-2">
                                        <div className="hq-search-wrapper" style={{ minWidth: '200px', flex: 'none' }}>
                                            <Search size={13} className="search-tint" style={{ top: '8px', left: '10px' }} />
                                            <input
                                                type="text"
                                                placeholder="Search candidate..."
                                                value={contestLbSearch}
                                                onChange={(e) => setContestLbSearch(e.target.value)}
                                                style={{ padding: '6px 28px 6px 30px', fontSize: '12px' }}
                                            />
                                            {contestLbSearch && (
                                                <button type="button" className="hq-search-clear-btn" style={{ top: '4px' }} onClick={() => setContestLbSearch("")}>
                                                    <X size={12} />
                                                </button>
                                            )}
                                        </div>
                                        <button type="button" className="hq-discard-btn micro-btn font-bold" onClick={downloadContestCSV}>
                                            <FileText size={13} className="inline-spacer" /> CSV
                                        </button>
                                    </div>
                                </div>

                                {(() => {
                                    const isHostContest = inspectedContest.hostUserId === getActiveUserId();
                                    return (
                                <>
                                <div className="hq-pill-scroll custom-scroll-h mb-3">
                                    <span className="pill-group-title"><ArrowUpDown size={13} /> Sort:</span>
                                    {[
                                        { key: "SCORE", label: "Top Score" },
                                        { key: "SOLVED", label: "Most Solved" },
                                        { key: "SPEED", label: "Fastest Avg Time" },
                                        { key: "MEMORY", label: "Lowest Avg Memory" },
                                        ...(isHostContest ? [{ key: "STRIKES", label: "Fewest Strikes" }] : [])
                                    ].map(item => (
                                        <button
                                            type="button"
                                            key={item.key}
                                            className={`hq-topic-pill font-bold ${contestLbSort === item.key ? "active" : ""}`}
                                            onClick={() => setContestLbSort(item.key)}
                                        >
                                            <span>{item.label}</span>
                                        </button>
                                    ))}
                                    {isHostContest && (
                                        <>
                                            <div className="pill-divider-v" />
                                            <span className="pill-group-title"><ShieldAlert size={13} /> Status:</span>
                                            {[
                                                { key: "ALL", label: "All Candidates" },
                                                { key: "COMPLETED", label: "Completed" },
                                                { key: "DISQUALIFIED", label: "Disqualified" }
                                            ].map(item => (
                                                <button
                                                    type="button"
                                                    key={item.key}
                                                    className={`hq-topic-pill font-bold ${contestLbStatusFilter === item.key ? "active" : ""}`}
                                                    onClick={() => setContestLbStatusFilter(item.key)}
                                                >
                                                    <span>{item.label}</span>
                                                </button>
                                            ))}
                                        </>
                                    )}
                                </div>

                                {filteredContestLb.length >= 3 && contestLbSort === "SCORE" && contestLbStatusFilter === "ALL" && !contestLbSearch && (
                                    <div className="asm-podium">
                                        {[filteredContestLb[1], filteredContestLb[0], filteredContestLb[2]].map((lb, i) => {
                                            const place = i === 0 ? 2 : i === 1 ? 1 : 3;
                                            return (
                                                <div key={lb.userId || place} className={`asm-podium-slot place-${place}`}>
                                                    <div className="asm-podium-avatar">{lb.username?.charAt(0).toUpperCase() || "U"}</div>
                                                    <span className="asm-podium-name">{lb.username}</span>
                                                    <span className="asm-podium-score">{lb.score || 0} pts</span>
                                                    <div className="asm-podium-block">
                                                        <Medal size={16} />
                                                        <span>#{place}</span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}

                                <div className="hq-table-card">
                                    <div className={`hq-table-header ${isHostContest ? "layout-grid-contest-lb-host" : "layout-grid-contest-lb"}`}>
                                        <div className="cell-aligned">Rank</div>
                                        <div className="cell-aligned">Candidate</div>
                                        <div className="cell-aligned">Solved</div>
                                        <div className="cell-aligned">Avg Time</div>
                                        <div className="cell-aligned">Avg Memory</div>
                                        {isHostContest && <div className="cell-aligned">Proctoring</div>}
                                        <div className="cell-aligned text-right justify-end">Score</div>
                                    </div>

                                    <div className="table-body-scroll custom-scroll">
                                        {filteredContestLb.length === 0 ? (
                                            <div className="hq-empty-state">
                                                <Trophy size={24} />
                                                <p>No candidates match this filter for this assessment.</p>
                                            </div>
                                        ) : (
                                            filteredContestLb.map((lb, idx) => {
                                                const isTopThree = idx < 3 && contestLbSort === "SCORE" && contestLbStatusFilter === "ALL" && !contestLbSearch;
                                                return (
                                                <div key={lb.userId || idx} className={`hq-table-row ${isHostContest ? "layout-grid-contest-lb-host" : "layout-grid-contest-lb"} row-animate-in`} style={{ "--row-index": idx }}>
                                                    <div className="cell-aligned font-bold">
                                                        {isTopThree ? (
                                                            <span className={`hq-rank-disc rank-${idx === 0 ? "gold" : idx === 1 ? "silver" : "bronze"}`}><Medal size={12} /></span>
                                                        ) : (
                                                            <span className="rank-std">#{lb.rank || idx + 1}</span>
                                                        )}
                                                    </div>
                                                    <div className="cell-aligned font-bold text-dark leaderboard-user-cell">
                                                        <span className="avatar-placeholder micro-avatar">{lb.username?.charAt(0).toUpperCase() || "U"}</span>
                                                        <span>{lb.username}</span>
                                                    </div>
                                                    <div className="cell-aligned">
                                                        {(lb.problemsSolved != null || lb.solvedCount != null) ? (
                                                            <span className="diff-pill easy-pill font-bold">{lb.problemsSolved ?? lb.solvedCount} solved</span>
                                                        ) : (
                                                            <span className="text-dim font-bold">—</span>
                                                        )}
                                                    </div>
                                                    <div className="hq-mono-metric cell-aligned font-bold text-dark">
                                                        <Clock size={11} className="inline-spacer text-dim" />
                                                        {lb.avgExecutionTime != null ? `${(lb.avgExecutionTime * 1000).toFixed(0)} ms` : "—"}
                                                    </div>
                                                    <div className="hq-mono-metric cell-aligned font-bold text-dark">
                                                        <HardDrive size={11} className="inline-spacer text-dim" />
                                                        {lb.avgMemoryUsed != null ? `${Number(lb.avgMemoryUsed).toFixed(1)} MB` : "—"}
                                                    </div>
                                                    {isHostContest && (
                                                        <div className="cell-aligned">
                                                            {lb.autoSubmitted ? (
                                                                <span className="hq-badge state-attempted"><ShieldAlert size={11} className="inline-spacer" />Disqualified</span>
                                                            ) : lb.warningStrikes > 0 ? (
                                                                <span className="diff-pill med-pill font-bold">{lb.warningStrikes}/5 strikes</span>
                                                            ) : (
                                                                <span className="hq-badge state-solved">Clean run</span>
                                                            )}
                                                        </div>
                                                    )}
                                                    <div className="hq-mono-metric cell-aligned text-right justify-end font-bold text-red">
                                                        {lb.score || 0} pts
                                                    </div>
                                                </div>
                                                );
                                            })
                                        )}
                                    </div>
                                </div>
                                </>
                                    );
                                })()}
                            </div>
                        ) : (
                            <>
                                <div className="hq-view-header-clean flex-row-header">
                                    <div>
                                        <h2>Assessment Arenas</h2>
                                        <p>Participate in timed technical assessments, track invitations, or host custom coding challenges.</p>
                                    </div>
                                    <button
    type="button"
    className="hero-action-btn font-bold"
    onClick={async () => {
        await refreshAuthUser();

        // Check local storage, current state user, and profileForm for verification flags
        const freshUser = JSON.parse(localStorage.getItem("user") || "{}");
        
        const isVerified = Boolean(
            freshUser?.isHostVerified || 
            user?.isHostVerified || 
            profileForm.isHostVerified || 
            freshUser?.role === 'ADMIN' || 
            user?.role === 'ADMIN'
        );

        if (isVerified) {
            setEditingContestId(null);
            setWizardStep(1);
            setContestForm({
                title: "",
                description: "",
                startTime: "",
                endTime: "",
                durationMinutes: 60,
                isPrivate: false,
                allowedLanguages: ["JAVA", "PYTHON", "CPP", "JAVASCRIPT"],
                selectedProblemIds: [],
                customProblems: [],
                invitedEmailsList: []
            });
            setEmailDraft("");
            setEmailDraftError("");
            setShowCreateContestModal(true);
        } else {
            setShowHostReqModal(true);
        }
    }}
>
    <Plus size={15} /> <span>Host New Assessment</span>
</button>
                                </div>

                                <div className="hq-action-bar">
                                    <div className="hq-search-wrapper">
                                        <Search size={15} className="search-tint" />
                                        <input type="text" placeholder="Search assessments by title or ID..." value={contestSearch} onChange={(e) => setContestSearch(e.target.value)} />
                                        {contestSearch && <button className="hq-search-clear-btn" onClick={() => setContestSearch("")} type="button"><X size={13} /></button>}
                                    </div>

                                    <div className="hq-pill-scroll custom-scroll-h mb-0">
                                        {[{ key: "ALL", label: "All Arenas" }, { key: "LIVE", label: "Active Now" }, { key: "INVITED", label: "Invitations" }, { key: "HOSTED", label: "Hosted by Me" }].map((item) => (
                                            <button type="button" key={item.key} className={`hq-topic-pill font-bold ${contestFilter === item.key ? "active" : ""}`} onClick={() => setContestFilter(item.key)}>
                                                <span>{item.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {contestSuccessMsg.text && (
                                    <div className={`hq-alert alert-${contestSuccessMsg.type} flex-cell-center`}>
                                        <CheckCircle2 size={15} className="inline-spacer" />
                                        <span>{contestSuccessMsg.text}</span>
                                        <button type="button" className="hq-alert-dismiss" onClick={() => setContestMessage({ type: "", text: "" })}>
                                            <X size={13} />
                                        </button>
                                    </div>
                                )}

                                <div className="contests-cards-grid">
                                    {filteredContests.length === 0 ? (
                                        <div className="hq-empty-state card-wide-empty">
                                            <ClipboardList size={32} />
                                            <p>No assessment arenas found matching this filter category.</p>
                                        </div>
                                    ) : (
                                        filteredContests.map((c) => {
                                            const now = new Date();
                                            const start = new Date(c.startTime);
                                            const end = new Date(c.endTime);
                                            const isLive = now >= start && now <= end;
                                            const isEnded = now > end;
                                            const isHost = c.hostUserId === getActiveUserId();

                                            return (
                                                <div key={c.id} className={`asm-card ${isLive ? "is-live" : ""}`}>
                                                    <div className="asm-card-top-accent" />
                                                    <div className="contest-card-header">
                                                        <div className="contest-status-pills">
                                                            {isLive ? (
                                                                <span className="contest-badge live"><Flame size={12} /> ACTIVE</span>
                                                            ) : isEnded ? (
                                                                <span className="contest-badge ended">CONCLUDED</span>
                                                            ) : (
                                                                <span className="contest-badge upcoming"><Clock size={12} /> UPCOMING</span>
                                                            )}
                                                            <span className={`contest-type-badge ${c.isPrivate ? "private" : "public"}`}>
                                                                {c.isPrivate ? <Lock size={10} /> : <Globe size={10} />}
                                                                {c.isPrivate ? "Private" : "Public"}
                                                            </span>
                                                            {isHost && <span className="asm-host-pill"><IdCard size={10} /> Hosted by you</span>}
                                                        </div>
                                                        <h3 className="contest-title">{c.title}</h3>
                                                    </div>

                                                    <p className="contest-description">{c.description || "No description provided."}</p>

                                                    <div className="contest-meta-info">
                                                        <div className="meta-info-row font-bold">
                                                            <Calendar size={13} /> 
                                                            <span>Start: {new Date(c.startTime).toLocaleString()}</span>
                                                        </div>
                                                        <div className="meta-info-row font-bold">
                                                            <Clock size={13} /> 
                                                            <span>End: {new Date(c.endTime).toLocaleString()}</span>
                                                        </div>
                                                        <div className="meta-info-row font-bold">
                                                            <Gauge size={13} /> 
                                                            <span>Duration: {c.durationMinutes ? `${c.durationMinutes} min` : "—"} per candidate</span>
                                                        </div>
                                                        <div className="meta-info-row font-bold">
                                                            <Users size={13} /> 
                                                            <span>{c.totalParticipants || 0} Candidates enrolled</span>
                                                        </div>
                                                    </div>

                                                    <div className="contest-card-footer">
                                                        <div className="flex-cell-center gap-1">
                                                            <button
                                                                type="button"
                                                                className="playground-icon-btn font-bold"
                                                                onClick={() => handleInspectContest(c)}
                                                                title="Inspect Standings"
                                                            >
                                                                <Eye size={13} /> <span>Standings</span>
                                                            </button>
                                                            <button
                                                                type="button"
                                                                className="playground-icon-btn font-bold"
                                                                onClick={() => {
                                                                    const link = `${window.location.origin}/contest/${c.id}/lobby`;
                                                                    navigator.clipboard.writeText(link);
                                                                    setContestMessage({ type: "success", text: "Invite link copied to clipboard!" });
                                                                }}
                                                                title="Copy Invite Link"
                                                            >
                                                                <Copy size={13} /> <span>Share</span>
                                                            </button>
                                                            {isHost && (
                                                                <button
                                                                    type="button"
                                                                    className="playground-icon-btn font-bold asm-manage-icon-btn"
                                                                    onClick={() => handleOpenManageContest(c)}
                                                                    title="Manage Assessment"
                                                                >
                                                                    <Sliders size={13} /> <span>Manage</span>
                                                                </button>
                                                            )}
                                                            {c.isPrivate && isHost && (
                                                                <button
                                                                    type="button"
                                                                    className="playground-icon-btn font-bold asm-mail-btn"
                                                                    style={{ borderColor: 'rgba(22, 163, 74, 0.25)', color: '#16a34a' }}
                                                                    onClick={() => handleSendInvites(c.id)}
                                                                    disabled={sendingInvites}
                                                                    title="Email each invited candidate their unique access code"
                                                                >
                                                                    {sendingInvites ? <RefreshCw size={13} className="spinning" /> : <Mail size={13} />} <span>{sendingInvites ? "Sending..." : "Send Invites"}</span>
                                                                </button>
                                                            )}
                                                        </div>

                                                        {!isEnded && !c.hasAttempted && (
                                                            <button
                                                                type="button"
                                                                className="hq-submit-btn micro-btn font-bold"
                                                                onClick={() => navigate(`/contest/${c.id}/lobby`)}
                                                            >
                                                                {isLive ? "Enter Workspace" : "Enter Lobby"}
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                )}

                {/* ========================================================================= */}
                {/* 4. PLAYGROUND VIEW                                                        */}
                {/* ========================================================================= */}
                {activeTab === "playground" && (
                    <div className="hq-view-content animate-view-entry">
                        <div className="hq-view-header-clean flex-row-header">
                            <div>
                                <h2>Interactive Code Playground</h2>
                                <p>Write, compile, and execute code in any language with custom inputs.</p>
                            </div>

                            <div className="hq-pill-scroll custom-scroll-h mb-0">
                                {["JAVA", "PYTHON", "CPP", "JAVASCRIPT"].map((lang) => (
                                    <button
                                        type="button"
                                        key={lang}
                                        className={`hq-topic-pill font-bold ${compilerLang === lang ? "active" : ""}`}
                                        onClick={() => handleLanguageChange(lang)}
                                    >
                                        <Code2 size={13} />
                                        <span>{lang}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div 
                            ref={playgroundRef} 
                            className={`playground-workspace-container ${isFullScreen ? "is-fullscreen" : ""}`}
                        >
                            <div className="playground-split-grid">
                                <div className="playground-card editor-card">
                                    <div className="playground-card-header">
                                        <div className="flex-cell-center gap-2">
                                            <Code2 size={15} />
                                            <span>Source Code ({compilerLang})</span>
                                        </div>

                                        <div className="flex-cell-center gap-2">
                                            <button 
                                                type="button"
                                                className="playground-icon-btn fullscreen-toggle-btn font-bold" 
                                                onClick={toggleFullScreen}
                                            >
                                                {isFullScreen ? (
                                                    <>
                                                        <Minimize2 size={13} /> <span>Exit Full Screen</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Maximize2 size={13} /> <span>Full Screen</span>
                                                    </>
                                                )}
                                            </button>

                                            <button 
                                                type="button"
                                                className="playground-icon-btn font-bold" 
                                                onClick={() => setPlaygroundCode(BOILERPLATES[compilerLang] || "")}
                                            >
                                                <RotateCcw size={13} /> Reset
                                            </button>

                                            <button
                                                type="button"
                                                className="playground-run-btn font-bold"
                                                onClick={handleRunPlaygroundCode}
                                                disabled={compilerRunning}
                                            >
                                                {compilerRunning ? <RefreshCw size={13} className="spinning" /> : <Play size={13} fill="currentColor" />}
                                                <span>{compilerRunning ? "Running..." : "Run Code"}</span>
                                            </button>
                                        </div>
                                    </div>
                                    <textarea
                                        className="playground-textarea code-font custom-scroll light-editor"
                                        value={compilerCode}
                                        onChange={(e) => setPlaygroundCode(e.target.value)}
                                        placeholder="Write your code here..."
                                        spellCheck="false"
                                    />
                                </div>

                                <div className="playground-right-stack">
                                    <div className="playground-card input-card">
                                        <div className="playground-card-header">
                                            <div className="flex-cell-center gap-2">
                                                <Sliders size={14} />
                                                <span>Custom Input (stdin)</span>
                                            </div>
                                        </div>
                                        <textarea
                                            className="playground-input-textarea code-font custom-scroll"
                                            value={compilerInput}
                                            onChange={(e) => setPlaygroundInput(e.target.value)}
                                            placeholder="Enter program input here (if required)..."
                                        />
                                    </div>

                                    <div className="playground-card output-card">
                                        <div className="playground-card-header justify-between">
                                            <div className="flex-cell-center gap-2">
                                                <Terminal size={14} />
                                                <span>Console Output</span>
                                            </div>
                                            {compilerMeta && (
                                                <div className="flex-cell-center gap-2 font-mono text-dim font-bold" style={{ fontSize: "11px" }}>
                                                    {compilerMeta.executionTime != null && (
                                                        <span>{(compilerMeta.executionTime * 1000).toFixed(0)} ms</span>
                                                    )}
                                                    {compilerMeta.memoryUsed != null && (
                                                        <span>{Number(compilerMeta.memoryUsed).toFixed(1)} MB</span>
                                                    )}
                                                    <span className={`hq-badge state-${compilerMeta.status === "ERROR" || compilerMeta.status === "COMPILATION_ERROR" || compilerMeta.status === "RUNTIME_ERROR" ? "attempted" : "solved"}`}>
                                                        {compilerMeta.status}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                        <pre className="playground-output-console code-font custom-scroll light-console">
                                            {compilerRunning ? (
                                                <span className="text-dim flex-cell-center gap-2 font-bold">
                                                    <RefreshCw size={13} className="spinning" /> Compiling and executing code...
                                                </span>
                                            ) : compilerOutput ? (
                                                compilerOutput
                                            ) : (
                                                <span className="text-dim font-bold">Click "Run Code" above to view execution output.</span>
                                            )}
                                        </pre>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* ========================================================================= */}
                {/* 5. LEADERBOARD VIEW                                                       */}
                {/* ========================================================================= */}
                {activeTab === "leaderboard" && (
                    <div className="hq-view-content animate-view-entry">
                        <div className="hq-view-header-clean flex-row-header">
                            <div>
                                <h2>Global Leaderboard</h2>
                                <p>Compare rankings, language preferences, and performance metrics across developers.</p>
                            </div>
                            <div className="flex-cell-center gap-2">
                                <div className="hq-search-wrapper" style={{ minWidth: '220px' }}>
                                    <Search size={14} className="search-tint" style={{ top: '10px' }} />
                                    <input
                                        type="text"
                                        placeholder="Search by username..."
                                        value={leaderboardSearch}
                                        onChange={(e) => setLeaderboardSearch(e.target.value)}
                                        style={{ padding: '8px 28px 8px 34px', fontSize: '13px' }}
                                    />
                                    {leaderboardSearch && (
                                        <button type="button" className="hq-search-clear-btn" style={{ top: '6px' }} onClick={() => setLeaderboardSearch("")}>
                                            <X size={12} />
                                        </button>
                                    )}
                                </div>
                                <button type="button" className="hq-discard-btn micro-btn font-bold" onClick={downloadGlobalCSV}>
                                    <FileText size={13} className="inline-spacer" /> Export
                                </button>
                            </div>
                        </div>

                        <div className="hq-pill-scroll custom-scroll-h mb-3">
                            <span className="pill-group-title"><Trophy size={13} /> Metric:</span>
                            {[
                                { key: "SOLVED", label: "Most Solved" },
                                { key: "ACCURACY", label: "Accuracy" },
                                { key: "SPEED", label: "Fastest Speed" },
                                { key: "MEMORY", label: "Lowest Memory" }
                            ].map(item => (
                                <button
                                    type="button"
                                    key={item.key}
                                    className={`hq-topic-pill font-bold ${leaderboardSort === item.key ? "active" : ""}`}
                                    onClick={() => setLeaderboardSort(item.key)}
                                >
                                    <span>{item.label}</span>
                                </button>
                            ))}

                            <div className="pill-divider-v" />

                            <span className="pill-group-title"><Code2 size={13} /> Language:</span>
                            {["ALL", "JAVA", "PYTHON", "CPP", "JAVASCRIPT"].map(lang => (
                                <button
                                    type="button"
                                    key={lang}
                                    className={`hq-topic-pill font-bold ${leaderboardLangFilter === lang ? "active" : ""}`}
                                    onClick={() => setLeaderboardLangFilter(lang)}
                                >
                                    <span>{lang}</span>
                                </button>
                            ))}
                        </div>

                        <div className="hq-table-card">
                            <div className="hq-table-header layout-grid-leaderboard-enhanced">
                                <div className="cell-aligned">Rank</div>
                                <div className="cell-aligned">Username</div>
                                <div className="cell-aligned">Top Lang</div>
                                <div className="cell-aligned">Accuracy</div>
                                <div className="cell-aligned">Avg Runtime</div>
                                <div className="cell-aligned">Avg Memory</div>
                                <div className="cell-aligned">E / M / H Breakdown</div>
                                <div className="cell-aligned text-right justify-end">Total Solved</div>
                            </div>

                            <div className="table-body-scroll custom-scroll">
                                {loading ? (
                                    <SkeletonRows columns={8} template="layout-grid-leaderboard-enhanced" />
                                ) : sortedLeaderboard.length === 0 ? (
                                    <div className="hq-empty-state">
                                        <Trophy size={26} />
                                        <p>No ranked records found matching your filters.</p>
                                    </div>
                                ) : (
                                    sortedLeaderboard.map((r, idx) => {
                                        const isCurrent = r.userId === getActiveUserId();
                                        let rankClass = "rank-std";
                                        if (r.currentRank === 1) rankClass = "rank-gold";
                                        else if (r.currentRank === 2) rankClass = "rank-silver";
                                        else if (r.currentRank === 3) rankClass = "rank-bronze";

                                        return (
                                            <div key={r.userId} className={`hq-table-row layout-grid-leaderboard-enhanced row-animate-in ${isCurrent ? "self-row" : ""}`} style={{ "--row-index": idx }}>
                                                <div className="cell-aligned">
                                                    <span className={`hq-rank-disc ${rankClass}`}>
                                                        {r.currentRank <= 3 ? <Medal size={12} /> : `#${r.currentRank}`}
                                                    </span>
                                                </div>

                                                <div className="cell-aligned text-ellipsis leaderboard-user-cell font-bold text-dark">
                                                    <span>{r.username}</span>
                                                    {isCurrent && <span className="identity-tag font-bold">YOU</span>}
                                                </div>

                                                <div className="cell-aligned">
                                                    <code className="hq-code-tag flex-cell-center gap-1 font-bold">
                                                        <Code2 size={11} /> {r.mostUsedLanguage || "N/A"}
                                                    </code>
                                                </div>

                                                <div className="hq-mono-metric font-bold text-dark cell-aligned">
                                                    {r.acceptanceRate ? r.acceptanceRate.toFixed(1) : "0.0"}%
                                                </div>

                                                <div className="hq-mono-metric font-bold text-dark cell-aligned">
                                                    <Clock size={11} className="inline-spacer text-dim" />
                                                    {r.avgExecutionTime != null ? `${(r.avgExecutionTime * 1000).toFixed(0)} ms` : "—"}
                                                </div>

                                                <div className="hq-mono-metric font-bold text-dark cell-aligned">
                                                    <HardDrive size={11} className="inline-spacer text-dim" />
                                                    {r.avgMemoryUsed != null ? `${Number(r.avgMemoryUsed).toFixed(1)} MB` : "—"}
                                                </div>

                                                <div className="cell-aligned gap-1 font-bold">
                                                    <span className="diff-pill easy-pill font-bold">E: {r.easySolved || 0}</span>
                                                    <span className="diff-pill med-pill font-bold">M: {r.mediumSolved || 0}</span>
                                                    <span className="diff-pill hard-pill font-bold">H: {r.hardSolved || 0}</span>
                                                </div>

                                                <div className="hq-solved-summary cell-aligned text-right justify-end font-bold text-dark">
                                                    {r.problemsSolved || 0} Solved
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* ========================================================================= */}
                {/* 6. SUBMISSIONS VIEW                                                       */}
                {/* ========================================================================= */}
                {activeTab === "submissions" && (
                    <div className="hq-view-content animate-view-entry">
                        <div className="hq-view-header-clean flex-row-header">
                            <div>
                                <h2>Submission History</h2>
                                <p>Review your logs from past code executions and test case results.</p>
                            </div>
                            <div className="flex-cell-center gap-2">
                                <div className="hq-search-wrapper" style={{ minWidth: '220px' }}>
                                    <Search size={14} className="search-tint" style={{ top: '10px' }} />
                                    <input
                                        type="text"
                                        placeholder="Search problem title or ID..."
                                        value={submissionSearch}
                                        onChange={(e) => setSubmissionSearch(e.target.value)}
                                        style={{ padding: '8px 28px 8px 34px', fontSize: '13px' }}
                                    />
                                    {submissionSearch && (
                                        <button type="button" className="hq-search-clear-btn" style={{ top: '6px' }} onClick={() => setSubmissionSearch("")}>
                                            <X size={12} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="hq-pill-scroll custom-scroll-h mb-3">
                            <span className="pill-group-title"><CheckCircle2 size={13} /> Verdict:</span>
                            {[
                                { key: "ALL", label: `All (${submissions.length})` },
                                { key: "ACCEPTED", label: `Accepted (${acceptedCount})` },
                                { key: "FAILED", label: `Failed (${submissions.length - acceptedCount})` }
                            ].map(item => (
                                <button
                                    type="button"
                                    key={item.key}
                                    className={`hq-topic-pill font-bold ${statusFilter === item.key ? "active" : ""}`}
                                    onClick={() => setStatusFilter(item.key)}
                                >
                                    <span>{item.label}</span>
                                </button>
                            ))}

                            <div className="pill-divider-v" />

                            <span className="pill-group-title"><Code2 size={13} /> Language:</span>
                            {["ALL", "JAVA", "PYTHON", "CPP", "JAVASCRIPT"].map(lang => (
                                <button
                                    type="button"
                                    key={lang}
                                    className={`hq-topic-pill font-bold ${submissionLangFilter === lang ? "active" : ""}`}
                                    onClick={() => setSubmissionLangFilter(lang)}
                                >
                                    <span>{lang}</span>
                                </button>
                            ))}
                        </div>

                        <div className="hq-table-card">
                            <div className="hq-table-header layout-grid-submissions">
                                <div className="cell-aligned">Problem ID</div>
                                <div className="cell-aligned">Problem Title</div>
                                <div className="cell-aligned">Status Verdict</div>
                                <div className="cell-aligned">Language</div>
                                <div className="cell-aligned">Execution Time</div>
                                <div className="cell-aligned text-right justify-end">Memory Used</div>
                            </div>

                            <div className="table-body-scroll custom-scroll">
                                {loading ? (
                                    <SkeletonRows columns={6} template="layout-grid-submissions" />
                                ) : submissionsError ? (
                                    <div className="hq-empty-state state-err">
                                        <AlertTriangle size={26} />
                                        <p>{submissionsError}</p>
                                    </div>
                                ) : submissions.length === 0 ? (
                                    <div className="hq-empty-state">
                                        <Inbox size={26} />
                                        <p>You have not submitted any solutions yet.</p>
                                    </div>
                                ) : filteredSubmissions.length === 0 ? (
                                    <div className="hq-empty-state">
                                        <Inbox size={26} />
                                        <p>No submissions match this filter query.</p>
                                    </div>
                                ) : (
                                    filteredSubmissions.map((sub, idx) => (
                                        <div key={sub.id} className="hq-table-row layout-grid-submissions row-animate-in" style={{ "--row-index": idx }}>
                                            <div className="hq-mono-metric font-bold text-dark cell-aligned">#{sub.problemId}</div>
                                            <div className="font-bold text-dark cell-aligned text-ellipsis">{sub.problemTitle || `Problem #${sub.problemId}`}</div>
                                            <div className="cell-aligned">
                                                <span className={`hq-state-pill font-bold comp-${sub.status?.toLowerCase() || "unknown"}`}>
                                                    {sub.status?.toUpperCase() === "ACCEPTED" || sub.status?.toUpperCase() === "SUCCESS" ? <CheckCircle2 size={11} className="inline-spacer" /> : <Lock size={11} className="inline-spacer" />}
                                                    {sub.status || "UNKNOWN"}
                                                </span>
                                            </div>
                                            <div className="cell-aligned"><code className="hq-code-tag font-bold">{sub.language || "—"}</code></div>
                                            <div className="hq-mono-metric font-bold text-dark cell-aligned"><Clock size={12} className="inline-spacer text-dim" />{sub.executionTime != null ? `${(sub.executionTime * 1000).toFixed(0)} ms` : "—"}</div>
                                            <div className="hq-mono-metric font-bold text-dark cell-aligned text-right justify-end"><CheckCircle size={12} className="inline-spacer text-dim" />{sub.memoryUsed != null ? `${Number(sub.memoryUsed).toFixed(2)} MB` : "—"}</div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* ========================================================================= */}
                {/* 7. CERTIFICATES VIEW (WITH COURSES)                                       */}
                {/* ========================================================================= */}
                {activeTab === "certificates" && (
                    <div className="hq-view-content animate-view-entry">
                        <div className="hq-view-header-clean flex-row-header">
                            <div>
                                <h2>Credentials & Training Hub</h2>
                                <p>Complete platform milestones or official courses to earn verifiable digital credentials.</p>
                            </div>
                        </div>

                        <div className="hq-pill-scroll custom-scroll-h mb-3">
                            <span className="pill-group-title"><Award size={13} /> Section:</span>
                            <button
                                type="button"
                                className={`hq-topic-pill font-bold ${certTab === "MILESTONES" ? "active" : ""}`}
                                onClick={() => setCertTab("MILESTONES")}
                            >
                                <span>Platform Milestones</span>
                            </button>
                            <button
                                type="button"
                                className={`hq-topic-pill font-bold ${certTab === "COURSES" ? "active" : ""}`}
                                onClick={() => setCertTab("COURSES")}
                            >
                                <span>Certification Courses</span>
                            </button>
                            <button
                                type="button"
                                className={`hq-topic-pill font-bold ${certTab === "CLAIMED" ? "active" : ""}`}
                                onClick={() => setCertTab("CLAIMED")}
                            >
                                <span>My Credentials</span>
                                {certificates.length > 0 && <span className="hq-badge count-badge ml-1" style={{backgroundColor: certTab === 'CLAIMED' ? 'rgba(255,255,255,0.2)' : 'rgba(239,68,68,0.1)', color: certTab==='CLAIMED'?'#fff':'#ef4444', padding: '1px 5px', fontSize: '9px', borderRadius: '4px'}}>{certificates.length}</span>}
                            </button>
                        </div>

                        {certMessage.text && (
                            <div className={`hq-alert alert-${certMessage.type} flex-cell-center`}>
                                {certMessage.type === "success" ? (
                                    <CheckCircle2 size={15} className="inline-spacer" />
                                ) : (
                                    <ShieldAlert size={15} className="inline-spacer" />
                                )}
                                <span>{certMessage.text}</span>
                                <button type="button" className="hq-alert-dismiss" onClick={() => setCertMessage({ type: "", text: "" })}>
                                    <X size={13} />
                                </button>
                            </div>
                        )}

                        {certTab === "MILESTONES" && (
                            <div className="animate-view-entry">
                                <div className="milestones-grid">
                                    {MILESTONES_DEF.map((m) => {
                                        const isClaimed = certificates.some(c => c.milestoneType === m.type);
                                        const isEligible = totalSolved >= m.reqCount;

                                        return (
                                            <div key={m.type} className={`milestone-card ${isClaimed ? "claimed" : isEligible ? "eligible" : "locked"}`}>
                                                <div className="milestone-badge">
                                                    {isClaimed ? <Check size={18} /> : <Award size={18} />}
                                                </div>
                                                <div className="milestone-content">
                                                    <h4 className="font-bold">{m.title}</h4>
                                                    <p>{m.description}</p>
                                                    <div className="milestone-progress">
                                                        <span className="font-bold">Progress: {totalSolved} / {m.reqCount} solved</span>
                                                        <div className="milestone-track">
                                                            <div
                                                                className="milestone-fill"
                                                                style={{ width: `${Math.min(100, (totalSolved / m.reqCount) * 100)}%` }}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="milestone-action">
                                                    {isClaimed ? (
                                                        <span className="hq-badge state-solved font-bold"><Check size={11} /> Claimed</span>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            className="hq-submit-btn micro-btn font-bold"
                                                            disabled={!isEligible || claimingMilestone === m.type}
                                                            onClick={() => handleClaimCertificate(m.type)}
                                                        >
                                                            {claimingMilestone === m.type ? "Claiming..." : isEligible ? "Claim Certificate" : "Locked"}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {certTab === "COURSES" && (
                            <div className="animate-view-entry">
                                {loading ? (
                                    <div className="hq-loader-spinner"><div className="micro-spinner" /> Fetching courses...</div>
                                ) : courses.length === 0 ? (
                                    <div className="hq-empty-state">
                                        <BookOpen size={32} />
                                        <p>No active courses available right now. Check back later!</p>
                                    </div>
                                ) : (
                                    <div className="contests-cards-grid">
                                        {courses.map(course => {
                                            const milestoneId = "COURSE_" + course.title.toUpperCase().replace(/[^A-Z0-9]/g, "_");
                                            const isClaimed = certificates.some(c => c.milestoneType === milestoneId);
                                            
                                            return (
                                            <div key={course.id} className="asm-card">
                                                <div className="asm-card-top-accent" style={{ background: isClaimed ? 'linear-gradient(90deg, #16a34a, #22c55e)' : 'linear-gradient(90deg, #3b82f6, #8b5cf6)' }} />
                                                <div className="contest-card-header">
                                                    <div className="contest-status-pills">
                                                        {isClaimed ? (
                                                            <span className="hq-badge state-solved font-bold"><CheckCircle2 size={12} className="inline-spacer"/> Certified</span>
                                                        ) : (
                                                            <span className="hq-badge state-unsolved font-bold"><Award size={12} className="inline-spacer"/> Available</span>
                                                        )}
                                                        <span className="diff-pill med-pill">{course.skill}</span>
                                                    </div>
                                                    <h3 className="contest-title">{course.title}</h3>
                                                </div>
                                                <p className="contest-description">{course.description || "Test your knowledge with multiple-choice questions."}</p>
                                                
                                                <div className="contest-meta-info" style={{ marginTop: '10px' }}>
                                                    <div className="meta-info-row font-bold">
                                                        <BookOpen size={13} /> <span>{course.questions?.length || 0} Questions</span>
                                                    </div>
                                                    <div className="meta-info-row font-bold">
                                                        <Award size={13} /> <span>70% Passing Threshold</span>
                                                    </div>
                                                </div>

                                                <div className="contest-card-footer" style={{ marginTop: 'auto', paddingTop: '12px' }}>
                                                    <button 
                                                        className="hq-submit-btn font-bold flex-cell-center gap-1 justify-center"
                                                        style={{ width: '100%', background: isClaimed ? 'linear-gradient(135deg, #2563eb, #1d4ed8)' : undefined }}
                                                        onClick={() => navigate(`/course/${course.id}`)}
                                                    >
                                                        {isClaimed ? (
                                                            <><RotateCcw size={14} /> Re-attempt Assessment</>
                                                        ) : (
                                                            <><Play size={14} fill="currentColor" /> Attempt Certification</>
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                        )})}
                                    </div>
                                )}
                            </div>
                        )}

                        {certTab === "CLAIMED" && (
                            <div className="animate-view-entry">
                                {loading ? (
                                    <div className="hq-loader-spinner"><div className="micro-spinner" /> Loading certificates...</div>
                                ) : certificates.length === 0 ? (
                                    <div className="hq-empty-state">
                                        <Award size={32} />
                                        <p>You have not unlocked any certificates yet. Complete milestones or courses above to earn your credentials!</p>
                                    </div>
                                ) : (
                                    <div className="claimed-certs-grid">
                                        {certificates.map((cert) => (
                                            <div key={cert.id} className="cert-credential-card" onClick={() => setSelectedCert(cert)}>
                                                <div className="cert-card-header">
                                                    <div className="cert-logo-mark">Code<span>XO</span></div>
                                                    <span className="cert-hash-tag font-bold">{cert.certificateHash}</span>
                                                </div>
                                                <div className="cert-card-body">
                                                    <h4 className="font-bold">{cert.title}</h4>
                                                    <p>{cert.description}</p>
                                                </div>
                                                <div className="cert-card-footer">
                                                    <span className="cert-date font-bold">Issued: {new Date(cert.issuedAt).toLocaleDateString()}</span>
                                                    <button type="button" className="cert-view-btn font-bold">Inspect & Print <ExternalLink size={12} /></button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* ========================================================================= */}
                {/* 8. SUPPORT & HELP CENTER                                                  */}
                {/* ========================================================================= */}
                {activeTab === "support" && (
                    <div className="hq-view-content animate-view-entry">
                        <div className="hq-view-header-clean flex-row-header">
                            <div>
                                <h2>Support & Help Center</h2>
                                <p>Need assistance? Create a support ticket or browse our resources.</p>
                            </div>
                            <button 
                                type="button" 
                                className="hero-action-btn font-bold" 
                                onClick={() => setShowCreateTicketModal(true)}
                            >
                                <Plus size={15} /> <span>New Ticket</span>
                            </button>
                        </div>

                        <div className="analytics-summary-grid grid-4-cols" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                            <div className="metric-card-box">
                                <div className="card-inner">
                                    <div className="card-info">
                                        <span className="card-lbl">Total Tickets</span>
                                        <h3 className="card-val">{tickets.length}</h3>
                                    </div>
                                    <div className="card-icon-wrap" style={{ color: '#3b82f6', backgroundColor: 'rgba(59, 130, 246, 0.08)' }}><MessageSquare size={18} /></div>
                                </div>
                            </div>
                            <div className="metric-card-box">
                                <div className="card-inner">
                                    <div className="card-info">
                                        <span className="card-lbl">Open & In Progress</span>
                                        <h3 className="card-val">{tickets.filter(t => t.status === "OPEN" || t.status === "IN_PROGRESS").length}</h3>
                                    </div>
                                    <div className="card-icon-wrap" style={{ color: '#f59e0b', backgroundColor: 'rgba(245, 158, 11, 0.08)' }}><LifeBuoy size={18} /></div>
                                </div>
                            </div>
                            
                            <div 
                                className="metric-card-box" 
                                style={{ cursor: 'pointer', border: '1px solid #e4e4e7', background: '#fafafa', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
                            >
                                <div className="flex-cell-center gap-2" style={{ flexDirection: 'column', color: '#18181b' }}>
                                    <Book size={24} className="text-red" />
                                    <h4 style={{ margin: 0, fontSize: '13.5px', fontWeight: '800' }}>Knowledge Base</h4>
                                    <span style={{ fontSize: '11.5px', color: '#71717a', fontWeight: '700' }}>Browse FAQ & Docs</span>
                                </div>
                            </div>
                        </div>

                        <div className="hq-action-bar" style={{ marginTop: '24px' }}>
                            <div className="hq-search-wrapper">
                                <Search size={15} className="search-tint" />
                                <input
                                    type="text"
                                    placeholder="Search tickets by subject or ID..."
                                    value={supportSearch}
                                    onChange={(e) => setSupportSearch(e.target.value)}
                                />
                                {supportSearch && (
                                    <button type="button" className="hq-search-clear-btn" onClick={() => setSupportSearch("")} title="Clear search">
                                        <X size={13} />
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="hq-pill-scroll custom-scroll-h mb-3">
                            <span className="pill-group-title"><Filter size={13} /> Status:</span>
                            {[
                                { key: "ALL", label: "All Tickets" },
                                { key: "OPEN", label: "Open" },
                                { key: "IN_PROGRESS", label: "In Progress" },
                                { key: "RESOLVED", label: "Resolved" },
                                { key: "CLOSED", label: "Closed" }
                            ].map(item => (
                                <button
                                    type="button"
                                    key={item.key}
                                    className={`hq-topic-pill font-bold ${supportFilter === item.key ? "active" : ""}`}
                                    onClick={() => setSupportFilter(item.key)}
                                >
                                    <span>{item.label}</span>
                                </button>
                            ))}
                        </div>

                        {loading ? (
                            <div className="ticket-cards-grid">
                                {Array.from({ length: 4 }).map((_, i) => (
                                    <div key={i} className="ticket-card skeleton-ticket-card">
                                        <span className="hq-skeleton-block" style={{ width: "40%", height: "12px" }} />
                                        <span className="hq-skeleton-block" style={{ width: "80%", height: "16px", marginTop: "10px" }} />
                                        <span className="hq-skeleton-block" style={{ width: "60%", height: "12px", marginTop: "16px" }} />
                                    </div>
                                ))}
                            </div>
                        ) : tickets.length === 0 ? (
                            <div className="hq-empty-state card-wide-empty">
                                <LifeBuoy size={32} />
                                <p>You haven't submitted any support requests. Create a ticket if you run into any issues.</p>
                            </div>
                        ) : filteredTickets.length === 0 ? (
                            <div className="hq-empty-state card-wide-empty">
                                <Search size={26} />
                                <p>No tickets match your search or filter criteria.</p>
                            </div>
                        ) : (
                            <div className="ticket-cards-grid">
                                {filteredTickets.map((tkt, idx) => {
                                    const isResolved = tkt.status === "RESOLVED" || tkt.status === "CLOSED";
                                    return (
                                        <div
                                            key={tkt.id}
                                            className={`ticket-card row-animate-in ${isResolved ? "has-response" : ""}`}
                                            style={{ "--row-index": idx }}
                                            onClick={() => setSelectedTicket(tkt)}
                                        >
                                            <div className="ticket-card-top">
                                                <span className="hq-mono-metric ticket-id-tag">{tkt.ticketId || `#${tkt.id}`}</span>
                                                <span className={`ticket-status-badge status-${tkt.status?.toLowerCase()}`}>{tkt.status}</span>
                                            </div>
                                            <h4 className="ticket-card-subject">{tkt.subject}</h4>
                                            <p className="ticket-card-preview">{tkt.description}</p>
                                            <div className="ticket-card-footer">
                                                <span className="diff-pill font-bold ticket-category-pill">{tkt.category}</span>
                                                <span className="ticket-card-date"><Calendar size={11} className="inline-spacer" />{new Date(tkt.createdAt).toLocaleDateString()}</span>
                                            </div>
                                            {isResolved && (
                                                <div className="ticket-card-response-hint">
                                                    <MessageSquare size={12} /> Support has replied — tap to view
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {/* ========================================================================= */}
                {/* 9. SETTINGS VIEW                                                          */}
                {/* ========================================================================= */}
                {activeTab === "profile" && (
                    <div className="hq-view-content animate-view-entry">
                        <div className="hq-view-header-clean">
                            <h2>Account & Profile Settings</h2>
                            <p>Manage your personal details, academic background, developer preferences, language options, and security settings.</p>
                        </div>

                        <div className="hq-settings-card-frame settings-panel-wide">
                            <div className="settings-tab-nav">
                                <button
                                    type="button"
                                    className={`settings-tab-btn ${settingsSection === "profile" ? "active" : ""}`}
                                    onClick={() => setSettingsSection("profile")}
                                >
                                    <IdCard size={14} /> <span>Profile Details</span>
                                </button>
                                <button
                                    type="button"
                                    className={`settings-tab-btn ${settingsSection === "academic" ? "active" : ""}`}
                                    onClick={() => setSettingsSection("academic")}
                                >
                                    <GraduationCap size={14} /> <span>Academic & Skills</span>
                                </button>
                                <button
                                    type="button"
                                    className={`settings-tab-btn ${settingsSection === "preferences" ? "active" : ""}`}
                                    onClick={() => setSettingsSection("preferences")}
                                >
                                    <Sliders size={14} /> <span>Dev Preferences</span>
                                </button>
                                <button
                                    type="button"
                                    className={`settings-tab-btn ${settingsSection === "language" ? "active" : ""}`}
                                    onClick={() => setSettingsSection("language")}
                                >
                                    <Languages size={14} /> <span>Language</span>
                                </button>
                                <button
                                    type="button"
                                    className={`settings-tab-btn ${settingsSection === "security" ? "active" : ""}`}
                                    onClick={() => setSettingsSection("security")}
                                >
                                    <KeyRound size={14} /> <span>Security</span>
                                </button>
                            </div>

                            <div className="settings-frame-body">
                                {profileMessage.text && (
                                    <div className={`hq-alert alert-${profileMessage.type} flex-cell-center`}>
                                        {profileMessage.type === "success" ? (
                                            <CheckCircle2 size={15} className="inline-spacer" />
                                        ) : (
                                            <ShieldAlert size={15} className="inline-spacer" />
                                        )}
                                        <span>{profileMessage.text}</span>
                                        <button
                                            type="button"
                                            className="hq-alert-dismiss"
                                            onClick={() => setProfileMessage({ type: "", text: "" })}
                                        >
                                            <X size={13} />
                                        </button>
                                    </div>
                                )}

                                <form className="hq-form-layout" onSubmit={handleProfileUpdate}>
                                    {settingsSection === "profile" && (
                                        <>
                                            <div className="admin-user-edit-header mb-3 flex-cell-center gap-2" style={{paddingBottom: '20px', borderBottom: '1px solid #e4e4e7'}}>
                                                <div className="avatar-wrapper" style={{position: 'relative', width: '64px', height: '64px'}}>
                                                    {currentAvatarUrl ? (
                                                        <img src={currentAvatarUrl} alt="avatar" style={{width:'100%', height:'100%', borderRadius:'50%', objectFit:'cover', border: '2px solid #f4f4f5'}} />
                                                    ) : (
                                                        <div className="avatar-placeholder" style={{width:'100%', height:'100%', borderRadius:'50%', fontSize:'24px'}}>{(profileForm.name || profileForm.username || "U")[0].toUpperCase()}</div>
                                                    )}
                                                    <label className="camera-btn" style={{position: 'absolute', bottom: '-4px', right: '-4px', backgroundColor: '#18181b', color: '#fff', padding: '4px', borderRadius: '50%', cursor: 'pointer', border: '2px solid #fff'}}>
                                                        <Camera size={12} />
                                                        <input type="file" accept="image/*" hidden onChange={handleProfilePicUpload} />
                                                    </label>
                                                </div>
                                                <div style={{flex: 1, marginLeft: '10px'}}>
                                                    <h4 style={{margin: 0, fontSize: '18px', fontWeight: '800', color: '#18181b'}}>{profileForm.name}</h4>
                                                    <span className="text-dim text-xs font-bold">@{profileForm.username}</span>
                                                </div>
                                            </div>

                                            {profileForm.organizationDetails && (
                                                <div className="org-details-box custom-scroll" style={{marginBottom: '20px', backgroundColor: '#fafafa', border: '1px solid #e4e4e7', borderRadius: '8px', padding: '12px', fontSize: '12.5px', color: '#3f3f46'}}>
                                                    <span className="font-bold flex-cell-center gap-1 mb-1" style={{color:'#18181b'}}><Building2 size={13}/> Organization Details:</span>
                                                    <pre style={{whiteSpace: 'pre-wrap', margin: '4px 0', fontFamily: 'inherit', fontWeight: '600'}}>{profileForm.organizationDetails}</pre>
                                                    <div style={{marginTop: '10px'}}>
                                                        {profileForm.isHostVerified ? (
                                                            <span className="hq-badge state-solved flex-cell-center gap-1" style={{display: 'inline-flex'}}><ShieldCheck size={12}/> Verified Assessment Host</span>
                                                        ) : (
                                                            <span className="hq-badge state-attempted flex-cell-center gap-1" style={{display: 'inline-flex', backgroundColor: '#fffbeb', color: '#d97706', borderColor: '#fde68a'}}><Clock size={12}/> Verification Pending</span>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            <h4 className="settings-sub-heading">Primary Identity</h4>
                                            <div className="hq-form-row-twin">
                                                <div className="hq-input-group">
                                                    <label className="font-bold">Full Name</label>
                                                    <input
                                                        type="text"
                                                        value={profileForm.name}
                                                        onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="hq-input-group">
                                                    <label className="font-bold">Username</label>
                                                    <input
                                                        type="text"
                                                        value={profileForm.username}
                                                        onChange={(e) => setProfileForm({ ...profileForm, username: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="hq-form-row-twin">
                                                <div className="hq-input-group">
                                                    <label className="font-bold">Email Address</label>
                                                    <input
                                                        type="email"
                                                        value={profileForm.email}
                                                        onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div className="hq-input-group">
                                                    <label className="font-bold">Phone Number</label>
                                                    <input
                                                        type="tel"
                                                        placeholder="+91 98765 43210"
                                                        value={profileForm.phone}
                                                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                                                    />
                                                </div>
                                            </div>

                                            <div className="hq-form-row-twin">
                                                <div className="hq-input-group">
                                                    <label className="font-bold">Gender</label>
                                                    <select
                                                        value={profileForm.gender}
                                                        onChange={(e) => setProfileForm({ ...profileForm, gender: e.target.value })}
                                                        className="hq-select-input font-bold"
                                                    >
                                                        <option value="">Select Gender</option>
                                                        <option value="Male">Male</option>
                                                        <option value="Female">Female</option>
                                                        <option value="Non-Binary">Non-Binary</option>
                                                        <option value="Prefer not to say">Prefer not to say</option>
                                                    </select>
                                                </div>
                                                <div className="hq-input-group">
                                                    <label className="font-bold">Date of Birth</label>
                                                    <input
                                                        type="date"
                                                        value={profileForm.birthDate}
                                                        onChange={(e) => setProfileForm({ ...profileForm, birthDate: e.target.value })}
                                                    />
                                                </div>
                                            </div>

                                            <div className="hq-input-group">
                                                <label className="font-bold">Bio / About Me</label>
                                                <textarea
                                                    rows="4"
                                                    className="hq-textarea-input"
                                                    placeholder="Write a brief intro about your coding journey..."
                                                    value={profileForm.bio}
                                                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                                                />
                                            </div>
                                        </>
                                    )}

                                    {settingsSection === "academic" && (
                                        <>
                                            <h4 className="settings-sub-heading">Academic Background</h4>
                                            <div className="hq-form-row-twin">
                                                <div className="hq-input-group">
                                                    <label className="font-bold">Institution / College</label>
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. K.K. Wagh Institute of Engineering"
                                                        value={profileForm.institution}
                                                        onChange={(e) => setProfileForm({ ...profileForm, institution: e.target.value })}
                                                    />
                                                </div>
                                                <div className="hq-input-group">
                                                    <label className="font-bold">Degree / Course</label>
                                                    <input
                                                        type="text"
                                                        placeholder="e.g. B.Tech Computer Engineering"
                                                        value={profileForm.degree}
                                                        onChange={(e) => setProfileForm({ ...profileForm, degree: e.target.value })}
                                                    />
                                                </div>
                                            </div>

                                            <div className="hq-input-group">
                                                <label className="font-bold">Graduation Year</label>
                                                <input
                                                    type="number"
                                                    min="1980"
                                                    max="2100"
                                                    placeholder="e.g. 2027"
                                                    value={profileForm.graduationYear}
                                                    onChange={(e) => setProfileForm({ ...profileForm, graduationYear: e.target.value })}
                                                />
                                            </div>

                                            <h4 className="settings-sub-heading" style={{ marginTop: "12px" }}>Skills & Tech Stack</h4>
                                            <div className="hq-input-group">
                                                <label className="font-bold"><Tags size={12} className="inline-spacer" />Skills (comma separated)</label>
                                                <input
                                                    type="text"
                                                    placeholder="e.g. Java, DSA, React, SQL"
                                                    value={profileForm.skills}
                                                    onChange={(e) => setProfileForm({ ...profileForm, skills: e.target.value })}
                                                />
                                                {profileForm.skills && (
                                                    <div className="skills-preview-wrap">
                                                        {profileForm.skills.split(",").map(s => s.trim()).filter(Boolean).map((skill, i) => (
                                                            <span key={`${skill}-${i}`} className="skill-chip font-bold">{skill}</span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </>
                                    )}

                                    {settingsSection === "preferences" && (
                                        <>
                                            <h4 className="settings-sub-heading">Developer Preferences</h4>
                                            <div className="hq-input-group">
                                                <label className="font-bold">Preferred Primary Language</label>
                                                <select
                                                    value={profileForm.preferredLanguage}
                                                    onChange={(e) => setProfileForm({ ...profileForm, preferredLanguage: e.target.value })}
                                                    className="hq-select-input font-bold"
                                                >
                                                    <option value="JAVA">Java</option>
                                                    <option value="PYTHON">Python</option>
                                                    <option value="CPP">C++</option>
                                                    <option value="JAVASCRIPT">JavaScript</option>
                                                </select>
                                            </div>

                                            <h4 className="settings-sub-heading" style={{ marginTop: "12px" }}>Social & Portfolio Links</h4>
                                            <div className="hq-form-row-twin">
                                                <div className="hq-input-group">
                                                    <label className="font-bold"><Github size={12} className="inline-spacer" />GitHub Profile URL</label>
                                                    <input
                                                        type="url"
                                                        placeholder="https://github.com/username"
                                                        value={profileForm.githubUrl}
                                                        onChange={(e) => setProfileForm({ ...profileForm, githubUrl: e.target.value })}
                                                    />
                                                </div>
                                                <div className="hq-input-group">
                                                    <label className="font-bold"><Linkedin size={12} className="inline-spacer" />LinkedIn Profile URL</label>
                                                    <input
                                                        type="url"
                                                        placeholder="https://linkedin.com/in/username"
                                                        value={profileForm.linkedinUrl}
                                                        onChange={(e) => setProfileForm({ ...profileForm, linkedinUrl: e.target.value })}
                                                    />
                                                </div>
                                            </div>

                                            <div className="hq-input-group">
                                                <label className="font-bold"><Globe size={12} className="inline-spacer" />Portfolio / Website URL</label>
                                                <input
                                                    type="url"
                                                    placeholder="https://yourportfolio.dev"
                                                    value={profileForm.portfolioUrl}
                                                    onChange={(e) => setProfileForm({ ...profileForm, portfolioUrl: e.target.value })}
                                                />
                                            </div>
                                        </>
                                    )}

                                    {settingsSection === "language" && (
                                        <div className="animate-view-entry">
                                            <h4 className="settings-sub-heading">System Language & Translation</h4>
                                            <p className="language-tab-desc">
                                                Select a language below to translate the platform's interface using Google Translate. We support 115+ global and Indian regional languages.
                                            </p>

                                            <div className="language-search-header" style={{ marginBottom: "16px" }}>
                                                <div className="hq-search-wrapper" style={{ maxWidth: '100%' }}>
                                                    <Search size={15} className="search-tint" style={{ top: "11px" }}/>
                                                    <input
                                                        type="text"
                                                        placeholder="Search 115+ global and Indian languages..."
                                                        value={languageSearch}
                                                        onChange={(e) => setLanguageSearch(e.target.value)}
                                                        style={{ padding: "10px 36px" }}
                                                    />
                                                    {languageSearch && (
                                                        <button type="button" className="hq-search-clear-btn" style={{ top: "9px" }} onClick={() => setLanguageSearch("")}>
                                                            <X size={13} />
                                                        </button>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="language-list-container custom-scroll">
                                                {filteredLanguagesList.length === 0 ? (
                                                    <div className="hq-empty-state">
                                                        <Languages size={24} />
                                                        <p>No languages matched your search "{languageSearch}".</p>
                                                    </div>
                                                ) : (
                                                    filteredLanguagesList.map((lang) => {
                                                        const isSelected = currentAppLanguage === lang.code;
                                                        return (
                                                            <div
                                                                key={lang.code}
                                                                className={`translation-lang-card ${isSelected ? "selected" : ""}`}
                                                                onClick={() => changeLanguage(lang.code)}
                                                            >
                                                                <span className="lang-flag">{lang.flag}</span>
                                                                <div className="lang-names">
                                                                    <span className="lang-title font-bold">{lang.name}</span>
                                                                    {lang.native && lang.native !== lang.name && (
                                                                         <span className="lang-native text-dim">({lang.native})</span>
                                                                    )}
                                                                </div>
                                                                {isSelected && <CheckCircle2 size={16} className="text-red ml-auto" />}
                                                            </div>
                                                        );
                                                    })
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {settingsSection === "security" && (
                                        <>
                                            <h4 className="settings-sub-heading">Change Password</h4>
                                            <div className="hq-input-group">
                                                <label className="font-bold">New Password</label>
                                                <div className="hq-password-wrapper">
                                                    <input
                                                        type={showPassword ? "text" : "password"}
                                                        placeholder="Leave blank to keep current password"
                                                        value={profileForm.password}
                                                        onChange={(e) => setProfileForm({ ...profileForm, password: e.target.value })}
                                                    />
                                                    <button
                                                        type="button"
                                                        className="hq-password-toggle-btn"
                                                        onClick={() => setShowPassword((v) => !v)}
                                                    >
                                                        {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="hq-input-group">
                                                <label className="font-bold">Confirm New Password</label>
                                                <div className="hq-password-wrapper">
                                                    <input
                                                        type={showConfirmPassword ? "text" : "password"}
                                                        placeholder="Re-enter new password"
                                                        value={profileForm.confirmPassword}
                                                        onChange={(e) => setProfileForm({ ...profileForm, confirmPassword: e.target.value })}
                                                    />
                                                    <button
                                                        type="button"
                                                        className="hq-password-toggle-btn"
                                                        onClick={() => setShowConfirmPassword((v) => !v)}
                                                    >
                                                        {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="security-note-box">
                                                <ShieldCheck size={15} />
                                                <span>Use a strong password with at least 8 characters.</span>
                                            </div>
                                        </>
                                    )}

                                    {settingsSection !== "language" && (
                                        <div className="hq-form-footer-action">
                                            <button type="submit" disabled={updatingProfile} className="hq-submit-btn font-bold">
                                                {updatingProfile ? "Saving changes..." : "Save Settings"}
                                            </button>
                                        </div>
                                    )}
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </main>

            {/* ========================================================================= */}
            {/* 4-STEP WIZARD MODAL: HOST NEW ASSESSMENT                                  */}
            {/* ========================================================================= */}
            {showCreateContestModal && (
                <div className="admin-modal-backdrop" onClick={() => { setShowCreateContestModal(false); setEditingContestId(null); }}>
                    <div className="admin-modal-card hq-settings-card-frame contest-wizard-width" onClick={(e) => e.stopPropagation()}>
                        <div className="settings-frame-header justify-between">
                            <div className="flex-cell-center gap-2">
                                <ClipboardList size={16} />
                                <h3>{editingContestId ? "Manage Assessment" : "Host New Assessment"} — Step {wizardStep} of 4</h3>
                            </div>
                            <button type="button" className="hq-alert-dismiss" onClick={() => { setShowCreateContestModal(false); setEditingContestId(null); }}>
                                <X size={14} />
                            </button>
                        </div>

                        <div className="wizard-progress-bar">
                            <div className="wizard-progress-fill" style={{ width: `${(wizardStep / 4) * 100}%` }} />
                        </div>

                        <div className="settings-frame-body">
                            <form onSubmit={handleCreateContestSubmit} onKeyDown={(e) => {
                                if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
                                    e.preventDefault();
                                }
                            }}>
                                {wizardStep === 1 && (
                                    <div className="wizard-step-content animate-view-entry">
                                        <h4 className="settings-sub-heading">Step 1: General Assessment Info</h4>
                                        <div className="hq-input-group">
                                            <label className="font-bold">Assessment Title</label>
                                            <input
                                                type="text"
                                                required
                                                placeholder="e.g. CodeXO Technical Arena 2026"
                                                value={contestForm.title}
                                                onChange={(e) => setContestForm({ ...contestForm, title: e.target.value })}
                                            />
                                        </div>
                                        <div className="hq-input-group">
                                            <label className="font-bold">Assessment Description & Rules</label>
                                            <textarea
                                                rows="4"
                                                className="hq-textarea-input"
                                                placeholder="Provide detailed instructions, rules, and scoring system details..."
                                                value={contestForm.description}
                                                onChange={(e) => setContestForm({ ...contestForm, description: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                )}

                                {wizardStep === 2 && (
                                    <div className="wizard-step-content animate-view-entry">
                                        <h4 className="settings-sub-heading">Step 2: Schedule & Access Controls</h4>
                                        <div className="hq-form-row-twin">
                                            <div className="hq-input-group">
                                                <label className="font-bold">Start Date & Time</label>
                                                <input
                                                    type="datetime-local"
                                                    required
                                                    value={contestForm.startTime}
                                                    onChange={(e) => setContestForm({ ...contestForm, startTime: e.target.value })}
                                                />
                                            </div>
                                            <div className="hq-input-group">
                                                <label className="font-bold">End Date & Time</label>
                                                <input
                                                    type="datetime-local"
                                                    required
                                                    value={contestForm.endTime}
                                                    onChange={(e) => setContestForm({ ...contestForm, endTime: e.target.value })}
                                                />
                                            </div>
                                        </div>

                                        <div className="hq-input-group">
                                            <label className="font-bold"><Gauge size={12} className="inline-spacer" />Test Duration Per Candidate (minutes)</label>
                                            <input
                                                type="number"
                                                min="5"
                                                step="5"
                                                required
                                                placeholder="e.g. 60"
                                                value={contestForm.durationMinutes}
                                                onChange={(e) => setContestForm({ ...contestForm, durationMinutes: e.target.value })}
                                            />
                                            <span className="asm-field-hint"><Clock size={12} /> Once a candidate enters the workspace, their personal countdown runs for this many minutes (or until the assessment window closes, whichever comes first).</span>
                                        </div>

                                        <div className="hq-input-group">
                                            <label className="font-bold">Visibility Type</label>
                                            <div className="asm-visibility-toggle">
                                                <button
                                                    type="button"
                                                    className={`asm-visibility-opt ${!contestForm.isPrivate ? "active" : ""}`}
                                                    onClick={() => setContestForm({ ...contestForm, isPrivate: false })}
                                                >
                                                    <Globe size={16} />
                                                    <div>
                                                        <strong>Public</strong>
                                                        <span>Open for anyone to join</span>
                                                    </div>
                                                </button>
                                                <button
                                                    type="button"
                                                    className={`asm-visibility-opt ${contestForm.isPrivate ? "active" : ""}`}
                                                    onClick={() => setContestForm({ ...contestForm, isPrivate: true })}
                                                >
                                                    <Lock size={16} />
                                                    <div>
                                                        <strong>Private</strong>
                                                        <span>Invite only via email</span>
                                                    </div>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {wizardStep === 3 && (
                                    <div className="wizard-step-content animate-view-entry">
                                        <h4 className="settings-sub-heading">Step 3: Problems & Test Cases</h4>

                                        <div className="hq-code-tabs mb-3">
                                            <button
                                                type="button"
                                                className={`hq-code-tab-btn font-bold ${problemMode === "LIBRARY" ? "active" : ""}`}
                                                onClick={() => setProblemMode("LIBRARY")}
                                            >
                                                <BookOpen size={13} /> Select from Library ({contestForm.selectedProblemIds.length})
                                            </button>
                                            <button
                                                type="button"
                                                className={`hq-code-tab-btn font-bold ${problemMode === "CUSTOM" ? "active" : ""}`}
                                                onClick={() => setProblemMode("CUSTOM")}
                                            >
                                                <FolderPlus size={13} /> Create Custom Problem ({contestForm.customProblems.length})
                                            </button>
                                        </div>

                                        {problemMode === "LIBRARY" ? (
                                            <div className="hq-input-group">
                                                <label className="font-bold">Select Problems From Database</label>
                                                <div className="wizard-problem-selector custom-scroll">
                                                    {problems.map((prob) => {
                                                        const pId = prob.id || prob.problemId;
                                                        const isSelected = contestForm.selectedProblemIds.includes(pId);
                                                        return (
                                                            <div
                                                                key={pId}
                                                                className={`problem-select-row ${isSelected ? "selected" : ""}`}
                                                                onClick={() => {
                                                                    const updated = isSelected
                                                                        ? contestForm.selectedProblemIds.filter((id) => id !== pId)
                                                                        : [...contestForm.selectedProblemIds, pId];
                                                                    setContestForm({ ...contestForm, selectedProblemIds: updated });
                                                                }}
                                                            >
                                                                {isSelected ? <CheckSquare size={14} className="text-red" /> : <Square size={14} />}
                                                                <span className="idx-tag font-bold">#{pId}</span>
                                                                <strong className="text-dark font-bold">{prob.title}</strong>
                                                                <span className={`hq-diff-indicator label-${prob.difficulty?.toLowerCase()} ml-auto font-bold`}>
                                                                    {prob.difficulty}
                                                                </span>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="custom-problem-creator-box">
                                                <div className="hq-form-row-twin">
                                                    <div className="hq-input-group">
                                                        <label className="font-bold">Problem Title</label>
                                                        <input
                                                            type="text"
                                                            placeholder="e.g. Reverse Binary Tree"
                                                            value={newCustomProblem.title}
                                                            onChange={(e) => setNewCustomProblem({ ...newCustomProblem, title: e.target.value })}
                                                        />
                                                    </div>
                                                    <div className="hq-form-row-twin" style={{ gap: '10px' }}>
                                                        <div className="hq-input-group">
                                                            <label className="font-bold">Difficulty</label>
                                                            <select
                                                                className="hq-select-input font-bold"
                                                                value={newCustomProblem.difficulty}
                                                                onChange={(e) => setNewCustomProblem({ ...newCustomProblem, difficulty: e.target.value })}
                                                            >
                                                                <option value="EASY">Easy</option>
                                                                <option value="MEDIUM">Medium</option>
                                                                <option value="HARD">Hard</option>
                                                            </select>
                                                        </div>
                                                        <div className="hq-input-group">
                                                            <label className="font-bold">Marks / Points</label>
                                                            <input
                                                                type="number"
                                                                min="1"
                                                                className="hq-select-input font-bold"
                                                                placeholder="e.g. 15"
                                                                value={newCustomProblem.totalPoints}
                                                                onChange={(e) => setNewCustomProblem({ ...newCustomProblem, totalPoints: parseInt(e.target.value) || 0 })}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="hq-input-group">
                                                    <label className="font-bold">Problem Description</label>
                                                    <textarea
                                                        rows="3"
                                                        className="hq-textarea-input"
                                                        placeholder="Describe challenge logic..."
                                                        value={newCustomProblem.description}
                                                        onChange={(e) => setNewCustomProblem({ ...newCustomProblem, description: e.target.value })}
                                                    />
                                                </div>

                                                <div className="hq-input-group">
                                                    <label className="font-bold">Constraints</label>
                                                    <textarea
                                                        rows="2"
                                                        className="hq-textarea-input"
                                                        placeholder="e.g., 1 <= nums.length <= 10^4"
                                                        value={newCustomProblem.constraints}
                                                        onChange={(e) => setNewCustomProblem({ ...newCustomProblem, constraints: e.target.value })}
                                                    />
                                                </div>

                                                <div className="hq-input-group">
                                                    <label className="flex-cell-center gap-2 font-bold"><Code2 size={13} /> Starter Code Templates</label>
                                                    <div className="hq-code-tabs">
                                                        {CODE_TABS.map(tab => {
                                                            const TabIcon = tab.icon;
                                                            return (
                                                                <button
                                                                    key={tab.key}
                                                                    type="button"
                                                                    className={`hq-code-tab-btn font-bold ${activeCustomCodeTab === tab.key ? "active" : ""}`}
                                                                    onClick={() => setActiveCustomCodeTab(tab.key)}
                                                                >
                                                                    <TabIcon size={13} /> {tab.label}
                                                                    {newCustomProblem[tab.key]?.trim() && <span className="hq-code-tab-dot" />}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                    <textarea
                                                        name={activeCustomCodeTab}
                                                        rows="6"
                                                        className="code-textarea hq-code-tab-panel hq-textarea-input"
                                                        value={newCustomProblem[activeCustomCodeTab]}
                                                        onChange={(e) => setNewCustomProblem({ ...newCustomProblem, [activeCustomCodeTab]: e.target.value })}
                                                    />
                                                </div>

                                                <div className="hq-input-group">
                                                    <label className="font-bold">Allowed Languages for this Problem</label>
                                                    <div className="lang-checkbox-grid">
                                                        {["JAVA", "PYTHON", "CPP", "JAVASCRIPT"].map((lang) => {
                                                            const isChecked = newCustomProblem.allowedLanguages.includes(lang);
                                                            return (
                                                                <div
                                                                    key={lang}
                                                                    className={`lang-check-card ${isChecked ? "checked" : ""}`}
                                                                    onClick={() => {
                                                                        const updated = isChecked
                                                                            ? newCustomProblem.allowedLanguages.filter((l) => l !== lang)
                                                                            : [...newCustomProblem.allowedLanguages, lang];
                                                                        setNewCustomProblem({ ...newCustomProblem, allowedLanguages: updated });
                                                                    }}
                                                                >
                                                                    {isChecked ? <CheckSquare size={13} className="text-red" /> : <Square size={13} />}
                                                                    <span className="font-bold">{lang}</span>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>

                                                <div className="hq-input-group">
                                                    <div className="flex-row-header mb-1">
                                                        <label className="font-bold">Test Cases ({newCustomProblem.testCases.length})</label>
                                                        <button
                                                            type="button"
                                                            className="playground-icon-btn font-bold"
                                                            onClick={handleAddTestCaseToCustomProb}
                                                        >
                                                            <Plus size={12} /> Add Test Case
                                                        </button>
                                                    </div>

                                                    <div className="custom-testcases-scroll custom-scroll">
                                                        {newCustomProblem.testCases.map((tc, tcIdx) => (
                                                            <div key={tcIdx} className="custom-tc-card">
                                                                <div className="flex-row-header mb-1">
                                                                    <span className="pill-group-title font-bold">Test Case #{tcIdx + 1}</span>
                                                                    {newCustomProblem.testCases.length > 1 && (
                                                                        <button
                                                                            type="button"
                                                                            className="hq-search-clear-btn text-red"
                                                                            onClick={() => handleRemoveTestCaseFromCustomProb(tcIdx)}
                                                                        >
                                                                            <Trash2 size={12} />
                                                                        </button>
                                                                    )}
                                                                </div>
                                                                <div className="hq-form-row-twin">
                                                                    <input
                                                                        type="text"
                                                                        placeholder="Input (STDIN)"
                                                                        value={tc.input}
                                                                        onChange={(e) => {
                                                                            const updated = [...newCustomProblem.testCases];
                                                                            updated[tcIdx].input = e.target.value;
                                                                            setNewCustomProblem({ ...newCustomProblem, testCases: updated });
                                                                        }}
                                                                    />
                                                                    <input
                                                                        type="text"
                                                                        placeholder="Expected Output (STDOUT)"
                                                                        value={tc.expectedOutput}
                                                                        onChange={(e) => {
                                                                            const updated = [...newCustomProblem.testCases];
                                                                            updated[tcIdx].expectedOutput = e.target.value;
                                                                            setNewCustomProblem({ ...newCustomProblem, testCases: updated });
                                                                        }}
                                                                    />
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <button
                                                    type="button"
                                                    className="hq-submit-btn micro-btn mb-3 font-bold"
                                                    onClick={handleAddCustomProblemToContest}
                                                >
                                                    <Plus size={13} /> Attach Custom Problem
                                                </button>

                                                {contestForm.customProblems.length > 0 && (
                                                    <div className="added-custom-probs-list">
                                                        <span className="pill-group-title font-bold">Added Custom Problems:</span>
                                                        {contestForm.customProblems.map((cp, idx) => (
                                                            <div key={cp.id} className="added-prob-chip">
                                                                <span><strong>{cp.title}</strong> ({cp.difficulty}) — {cp.testCases.length} Test cases</span>
                                                                <X size={13} className="chip-remove" onClick={() => handleRemoveCustomProblem(idx)} />
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {wizardStep === 4 && (
                                    <div className="wizard-step-content animate-view-entry">
                                        <h4 className="settings-sub-heading">Step 4: Confirmation & Invites</h4>

                                        {contestForm.isPrivate && (
                                            <div className="hq-input-group">
                                                <label className="font-bold">Invited Candidate Emails</label>
                                                <div className="email-add-row">
                                                    <input
                                                        type="email"
                                                        placeholder="candidate@example.com"
                                                        value={emailDraft}
                                                        onChange={(e) => { setEmailDraft(e.target.value); setEmailDraftError(""); }}
                                                        onKeyDown={(e) => {
                                                            if (e.key === "Enter") { e.preventDefault(); handleAddInviteEmail(); }
                                                        }}
                                                    />
                                                    <button type="button" className="hq-submit-btn micro-btn font-bold" onClick={handleAddInviteEmail}>
                                                        <Plus size={13} /> Add
                                                    </button>
                                                </div>
                                                {emailDraftError && <span className="asm-field-hint email-error-hint"><X size={12} /> {emailDraftError}</span>}
                                                <span className="asm-field-hint"><Mail size={12} /> Each candidate added below will receive their own unique access code by email once you publish or click "Send Email" on the assessment card.</span>

                                                {contestForm.invitedEmailsList.length > 0 && (
                                                    <div className="invited-email-table">
                                                        <div className="invited-email-table-head">
                                                            <span>#</span>
                                                            <span>Email Address</span>
                                                            <span></span>
                                                        </div>
                                                        {contestForm.invitedEmailsList.map((em, i) => (
                                                            <div key={em} className="invited-email-table-row">
                                                                <span className="font-mono text-dim">{i + 1}</span>
                                                                <span className="font-bold text-dark">{em}</span>
                                                                <button type="button" className="hq-search-clear-btn" onClick={() => handleRemoveInviteEmail(em)} title="Remove">
                                                                    <Trash2 size={12} />
                                                                </button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        <div className="contest-summary-preview">
                                            <h5 className="font-bold">Summary Review</h5>
                                            <ul>
                                                <li><strong>Title:</strong> {contestForm.title || "—"}</li>
                                                <li><strong>Schedule:</strong> {contestForm.startTime} to {contestForm.endTime}</li>
                                                <li><strong>Duration Per Candidate:</strong> {contestForm.durationMinutes || "—"} minutes</li>
                                                <li><strong>Access:</strong> {contestForm.isPrivate ? "Private (Invite Only)" : "Public"}</li>
                                                {contestForm.isPrivate && <li><strong>Invited Candidates:</strong> {contestForm.invitedEmailsList.length}</li>}
                                                <li><strong>Selected Library Problems:</strong> {contestForm.selectedProblemIds.length}</li>
                                                <li><strong>Created Custom Problems:</strong> {contestForm.customProblems.length}</li>
                                            </ul>
                                        </div>
                                    </div>
                                )}

                                <div className="hq-form-footer-action justify-between">
                                    {wizardStep > 1 ? (
                                        <button type="button" className="hq-discard-btn font-bold" onClick={() => setWizardStep((prev) => prev - 1)}>
                                            <ChevronLeft size={14} /> Back
                                        </button>
                                    ) : <div />}

                                    {wizardStep < 4 && (
                                        <button key="next-btn" type="button" className="hq-submit-btn font-bold" onClick={handleWizardNextStep}>
                                            Next Step <ChevronRight size={14} />
                                        </button>
                                    )}
                                    
                                    {wizardStep === 4 && (
                                        <button key="submit-btn" type="submit" className="hq-submit-btn font-bold" disabled={loading}>
                                            {loading ? (editingContestId ? "Saving Changes..." : "Publishing Arena...") : (editingContestId ? "Save Changes" : "Publish Assessment")}
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* ========================================================================= */}
            {/* APPLY FOR HOST VERIFICATION MODAL - RESTRUCTURED MULTI-FIELD FORM         */}
            {/* ========================================================================= */}
            {showHostReqModal && (
                <div className="admin-modal-backdrop" onClick={() => setShowHostReqModal(false)}>
                    <div className="admin-modal-card hq-settings-card-frame" onClick={(e) => e.stopPropagation()}>
                        <div className="settings-frame-header justify-between">
                            <div className="flex-cell-center gap-2">
                                <Lock size={15} />
                                <h3>Host Access Required</h3>
                            </div>
                            <button type="button" className="hq-alert-dismiss" onClick={() => setShowHostReqModal(false)}>
                                <X size={14} />
                            </button>
                        </div>
                        <div className="settings-frame-body custom-scroll">
                            <p style={{ fontSize: '13.5px', color: '#52525b', marginBottom: '16px', lineHeight: '1.6', fontWeight: '600' }}>
                                To create custom assessments and invite candidates, your organization must be verified by an administrator. Please provide your details below.
                            </p>
                            
                            {profileForm.organizationDetails ? (
                                <div className="org-details-box" style={{backgroundColor: '#fffbeb', borderColor: '#fde68a', color: '#92400e', padding: '12px', borderRadius: '8px', fontSize: '12.5px', fontWeight: '700'}}>
                                    <Clock size={14} className="inline-spacer"/> Your host verification request is currently under review by the admin team.
                                </div>
                            ) : (
                                <form onSubmit={handleHostVerificationSubmit} className="hq-form-layout">
                                    <div className="hq-form-row-twin">
                                        <div className="hq-input-group mb-0">
                                            <label className="font-bold">Organization / Company Name</label>
                                            <input 
                                                className="hq-select-input" 
                                                value={hostReqForm.companyName} 
                                                onChange={(e) => setHostReqForm({...hostReqForm, companyName: e.target.value})} 
                                                placeholder="e.g. TechCorp Inc." 
                                                required
                                            />
                                        </div>
                                        <div className="hq-input-group mb-0">
                                            <label className="font-bold">Your Designation / Role</label>
                                            <input 
                                                className="hq-select-input" 
                                                value={hostReqForm.designation} 
                                                onChange={(e) => setHostReqForm({...hostReqForm, designation: e.target.value})} 
                                                placeholder="e.g. Senior Recruiter" 
                                                required
                                            />
                                        </div>
                                    </div>
                                    
                                    <div className="hq-form-row-twin mt-3">
                                        <div className="hq-input-group mb-0">
                                            <label className="font-bold">Expected Monthly Candidates</label>
                                            <select 
                                                className="hq-select-input font-bold" 
                                                value={hostReqForm.expectedVolume} 
                                                onChange={(e) => setHostReqForm({...hostReqForm, expectedVolume: e.target.value})}
                                            >
                                                <option value="1-50">1 - 50 Candidates</option>
                                                <option value="51-200">51 - 200 Candidates</option>
                                                <option value="200+">200+ Candidates</option>
                                            </select>
                                        </div>
                                        <div className="hq-input-group mb-0">
                                            <label className="font-bold">Company Website URL</label>
                                            <input 
                                                type="url"
                                                className="hq-select-input" 
                                                value={hostReqForm.websiteUrl} 
                                                onChange={(e) => setHostReqForm({...hostReqForm, websiteUrl: e.target.value})} 
                                                placeholder="https://techcorp.com" 
                                            />
                                        </div>
                                    </div>

                                    <div className="hq-input-group mt-3 mb-0">
                                        <label className="font-bold">LinkedIn Profile (Optional)</label>
                                        <input 
                                            type="url"
                                            className="hq-select-input" 
                                            value={hostReqForm.linkedIn} 
                                            onChange={(e) => setHostReqForm({...hostReqForm, linkedIn: e.target.value})} 
                                            placeholder="https://linkedin.com/in/username" 
                                        />
                                    </div>

                                    <div className="hq-input-group mt-3 mb-0">
                                        <label className="font-bold">Primary Use Case</label>
                                        <textarea 
                                            rows="3" 
                                            className="hq-textarea-input" 
                                            value={hostReqForm.useCase} 
                                            onChange={(e) => setHostReqForm({...hostReqForm, useCase: e.target.value})} 
                                            placeholder="Describe how you plan to use the assessment platform..." 
                                            required
                                        />
                                    </div>

                                    <button 
                                        type="submit"
                                        className="hq-submit-btn font-bold justify-center w-full" 
                                        style={{ width: '100%', marginTop: '20px' }}
                                        disabled={isSubmittingHostReq}
                                    >
                                        {isSubmittingHostReq ? "Submitting Request..." : "Submit Verification Request"}
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ========================================================================= */}
            {/* TICKET CREATION WIZARD MODAL                                              */}
            {/* ========================================================================= */}
            {showCreateTicketModal && (
                <div className="admin-modal-backdrop" onClick={() => setShowCreateTicketModal(false)}>
                    <div className="admin-modal-card hq-settings-card-frame contest-wizard-width" onClick={(e) => e.stopPropagation()}>
                        <div className="settings-frame-header justify-between">
                            <div className="flex-cell-center gap-2">
                                <LifeBuoy size={16} />
                                <h3>Create Support Ticket</h3>
                            </div>
                            <button type="button" className="hq-alert-dismiss" onClick={() => setShowCreateTicketModal(false)}>
                                <X size={14} />
                            </button>
                        </div>

                        <div className="settings-frame-body">
                            {ticketMessage.text && (
                                <div className={`hq-alert alert-${ticketMessage.type} flex-cell-center`}>
                                    {ticketMessage.type === "success" ? (
                                        <CheckCircle2 size={15} className="inline-spacer" />
                                    ) : (
                                        <ShieldAlert size={15} className="inline-spacer" />
                                    )}
                                    <span>{ticketMessage.text}</span>
                                </div>
                            )}

                            <form onSubmit={handleCreateTicketSubmit}>
                                <div className="hq-input-group mb-3">
                                    <label className="font-bold">Issue Category</label>
                                    <select
                                        className="hq-select-input font-bold"
                                        value={ticketForm.category}
                                        onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}
                                        required
                                    >
                                        <option value="Technical Issue">Technical Issue</option>
                                        <option value="Account & Profile">Account & Profile</option>
                                        <option value="Billing & Subscription">Billing & Subscription</option>
                                        <option value="Bug Report">Bug Report</option>
                                        <option value="Feature Request">Feature Request</option>
                                        <option value="General Inquiry">General Inquiry</option>
                                    </select>
                                </div>

                                <div className="hq-input-group">
                                    <label className="font-bold">Subject Summary</label>
                                    <input
                                        type="text"
                                        placeholder="Briefly describe the issue..."
                                        value={ticketForm.subject}
                                        onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="hq-input-group">
                                    <label className="font-bold">Detailed Description</label>
                                    <textarea
                                        rows="5"
                                        className="hq-textarea-input"
                                        placeholder="Please provide as much context as possible. If it's a bug, list the steps to reproduce..."
                                        value={ticketForm.description}
                                        onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="hq-form-footer-action justify-between">
                                    <button type="button" className="hq-discard-btn font-bold" onClick={() => setShowCreateTicketModal(false)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="hq-submit-btn font-bold" disabled={submittingTicket}>
                                        {submittingTicket ? "Submitting..." : "Submit Ticket"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* TICKET THREAD DETAIL MODAL */}
            {selectedTicket && (
                <div className="admin-modal-backdrop" onClick={() => setSelectedTicket(null)}>
                    <div className="admin-modal-card hq-settings-card-frame ticket-thread-modal-width" onClick={(e) => e.stopPropagation()}>
                        <div className="settings-frame-header justify-between">
                            <div className="flex-cell-center gap-2">
                                <MessageSquare size={16} />
                                <h3>{selectedTicket.ticketId || `Ticket #${selectedTicket.id}`}</h3>
                            </div>
                            <button type="button" className="hq-alert-dismiss" onClick={() => setSelectedTicket(null)}>
                                <X size={14} />
                            </button>
                        </div>

                        <div className="settings-frame-body ticket-thread-body custom-scroll">
                            <div className="ticket-thread-meta-row">
                                <span className={`ticket-status-badge status-${selectedTicket.status?.toLowerCase()}`}>{selectedTicket.status}</span>
                                <span className="diff-pill font-bold ticket-category-pill">{selectedTicket.category}</span>
                                <span className="ticket-card-date"><Calendar size={11} className="inline-spacer" />Opened {new Date(selectedTicket.createdAt).toLocaleString()}</span>
                            </div>

                            <h4 className="ticket-thread-subject">{selectedTicket.subject}</h4>

                            <div className="ticket-thread-list">
                                <div className="ticket-msg-bubble user-bubble">
                                    <div className="ticket-msg-header">
                                        <span className="avatar-placeholder micro-avatar">{profileForm.name?.charAt(0).toUpperCase() || "U"}</span>
                                        <div>
                                            <strong>{profileForm.name || "You"}</strong>
                                            <span className="ticket-msg-time">{new Date(selectedTicket.createdAt).toLocaleString()}</span>
                                        </div>
                                    </div>
                                    <p>{selectedTicket.description}</p>
                                </div>

                                {(selectedTicket.status === "RESOLVED" || selectedTicket.status === "CLOSED") ? (
                                    selectedTicket.adminResponse ? (
                                        <div className="ticket-msg-bubble support-bubble">
                                            <div className="ticket-msg-header">
                                                <span className="avatar-placeholder micro-avatar support-avatar"><LifeBuoy size={14} /></span>
                                                <div>
                                                    <strong>CodeXO Support</strong>
                                                    <span className="ticket-msg-time">
                                                        {selectedTicket.resolvedAt ? new Date(selectedTicket.resolvedAt).toLocaleString() : "Response Sent"}
                                                    </span>
                                                </div>
                                            </div>
                                            <p>{selectedTicket.adminResponse}</p>
                                            <span className="ticket-resolved-tag"><CheckCircle2 size={12} className="inline-spacer" />Ticket {selectedTicket.status === "CLOSED" ? "closed" : "resolved"}</span>
                                        </div>
                                    ) : (
                                        <div className="ticket-msg-bubble support-bubble empty-response">
                                            <div className="ticket-msg-header">
                                                <span className="avatar-placeholder micro-avatar support-avatar"><LifeBuoy size={14} /></span>
                                                <strong>CodeXO Support</strong>
                                            </div>
                                            <p className="text-dim">This ticket was marked {selectedTicket.status.toLowerCase()} without a written response.</p>
                                        </div>
                                    )
                                ) : (
                                    <div className="ticket-thread-pending">
                                        <RefreshCw size={14} className="spinning" />
                                        <span>Our support team is reviewing this ticket. You'll see their reply here once it's resolved.</span>
                                    </div>
                                )}
                            </div>

                            <div className="hq-form-footer-action justify-between">
                                <span className="asm-field-hint">Ticket last updated {new Date(selectedTicket.updatedAt || selectedTicket.createdAt).toLocaleString()}</span>
                                <button type="button" className="hq-submit-btn font-bold" onClick={() => setSelectedTicket(null)}>Close Window</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* CERTIFICATE INSPECT MODAL */}
            {selectedCert && (
                <div className="admin-modal-backdrop" onClick={() => setSelectedCert(null)}>
                    <div className="admin-modal-card hq-settings-card-frame cert-inspect-modal-width" onClick={(e) => e.stopPropagation()}>
                        <div className="settings-frame-header justify-between">
                            <div className="flex-cell-center gap-2">
                                <Award size={15} />
                                <h3>Official Credentials Record</h3>
                            </div>
                            <button type="button" className="hq-alert-dismiss" onClick={() => setSelectedCert(null)}>
                                <X size={14} />
                            </button>
                        </div>
                        <div className="settings-frame-body">
                            <div className="cert-paper-mini" id="printable-certificate">
                                <div className="cert-border-mini">
                                    <div className="cert-brand-mini">Code<span>XO</span></div>
                                    <span className="cert-subtitle-mini">Official Administrative Record</span>

                                    <div className="cert-body-mini">
                                        <p className="cert-lead-mini">Issued to Candidate</p>
                                        <h3 className="cert-recipient-mini">{selectedCert.username || profileForm.username}</h3>
                                        <p className="cert-email-mini">({selectedCert.userEmail || profileForm.email})</p>
                                        <h4 className="cert-title-mini">{selectedCert.title}</h4>
                                        <p className="cert-desc-mini">{selectedCert.description}</p>
                                    </div>

                                    <div className="cert-footer-mini">
                                        <div>
                                            <span className="cert-meta-lbl-mini">Date Claimed</span>
                                            <strong>{new Date(selectedCert.issuedAt).toLocaleString()}</strong>
                                        </div>
                                        <div className="text-right">
                                            <span className="cert-meta-lbl-mini">Verification ID</span>
                                            <strong className="code-font">{selectedCert.certificateHash}</strong>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="hq-form-footer-action justify-between">
                                <button type="button" onClick={() => window.print()} className="hq-discard-btn font-bold">
                                    <Printer size={14} className="inline-spacer" /> Print Record
                                </button>
                                <button type="button" onClick={() => setSelectedCert(null)} className="hq-submit-btn font-bold">
                                    Close Window
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ========================================================================= */}
            {/* 10. AI CHATBOT INTEGRATION                                                */}
            {/* ========================================================================= */}
            <ChatBot />

        </div>
    );
}

function SkeletonRows({ columns, template }) {
    return (
        <div className="hq-skeleton-wrap">
            {Array.from({ length: 6 }).map((_, rowIdx) => (
                <div key={rowIdx} className={`hq-table-row ${template}`}>
                    {Array.from({ length: columns }).map((__, colIdx) => (
                        <div key={colIdx} className="cell-aligned">
                            <span className="hq-skeleton-block" style={{ width: `${55 + ((rowIdx + colIdx) % 4) * 10}%` }} />
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );
}

export default Dashboard;
