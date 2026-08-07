import { Coffee, FileCode2, Code2, Braces } from "lucide-react";

export const BOILERPLATES = {
    JAVA: `public class Solution {\n    public static void main(String[] args) {\n        System.out.println("Hello, CodeXO Playground!");\n    }\n}`,
    PYTHON: `def main():\n    print("Hello, CodeXO Playground!")\n\nif __name__ == "__main__":\n    main()`,
    CPP: `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, CodeXO Playground!" << endl;\n    return 0;\n}`,
    JAVASCRIPT: `function main() {\n    console.log("Hello, CodeXO Playground!");\n}\n\nmain();`
};

export const CODE_TABS = [
    { key: "starterCodeJava", label: "Java", icon: Coffee },
    { key: "starterCodeCpp", label: "C++", icon: FileCode2 },
    { key: "starterCodePython", label: "Python", icon: Code2 },
    { key: "starterCodeJavaScript", label: "JavaScript", icon: Braces }
];

export const DEFAULT_CUSTOM_PROBLEM = {
    title: "",
    description: "",
    difficulty: "EASY",
    topic: "Algorithms",
    totalPoints: 10,
    constraints: "",
    starterCodeJava: `public class Solution {\n    public static void main(String[] args) {\n        \n    }\n}`,
    starterCodeCpp: `#include <iostream>\nusing namespace std;\n\nint main() {\n    return 0;\n}`,
    starterCodePython: `def main():\n    pass\n\nif __name__ == "__main__":\n    main()`,
    starterCodeJavaScript: `function main() {\n    \n}\n\nmain();`,
    allowedLanguages: ["JAVA", "PYTHON", "CPP", "JAVASCRIPT"],
    testCases: [{ input: "", expectedOutput: "", hidden: false }]
};

export const MILESTONES_DEF = [
    { type: "PRO_250", title: "CodeXO Algorithmic Vanguard", reqCount: 250, description: "Solve 250 problems on CodeXO to demonstrate advanced problem-solving efficiency." },
    { type: "MASTER_500", title: "CodeXO Senior Competitive Programmer", reqCount: 500, description: "Solve 500 problems across complex data structures and algorithmic patterns." },
    { type: "EXPERT_1000", title: "CodeXO Grandmaster Centurion", reqCount: 1000, description: "Solve 1000 problems to reach grandmaster status in algorithmic mastery." }
];

export const SUPPORTED_TRANSLATION_LANGUAGES = [
    { code: "en", name: "English", native: "English", flag: "🇺🇸" },
    { code: "hi", name: "Hindi", native: "हिन्दी", flag: "🇮🇳" },
    { code: "es", name: "Spanish", native: "Español", flag: "🇪🇸" },
    { code: "fr", name: "French", native: "Français", flag: "🇫🇷" },
    { code: "de", name: "German", native: "Deutsch", flag: "🇩🇪" },
    { code: "zh-CN", name: "Chinese (Simplified)", native: "中文 (简体)", flag: "🇨🇳" },
    { code: "ja", name: "Japanese", native: "日本語", flag: "🇯🇵" },
    { code: "ru", name: "Russian", native: "Русский", flag: "🇷🇺" },
    { code: "ar", name: "Arabic", native: "العربية", flag: "🇸🇦" },
    { code: "pt", name: "Portuguese", native: "Português", flag: "🇵🇹" }
];
