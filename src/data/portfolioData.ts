export const PROFILE = {
  fullName: 'Srujan Bharadwaj S',
  displayName: 'SRUJAN BHARADWAJ S',
  title: 'AI & COMPUTER SCIENCE ENGINEERING STUDENT',
  college: 'Maharaja Institute of Technology, Mysuru',
  degree: 'Bachelor of Engineering (B.E.)',
  branch: 'Computer Science and Engineering (Artificial Intelligence)',
  academicStatus: '3rd Year, 5th Semester',
  academicStatusShort: '3rd Year | 5th Semester',
  githubUsername: 'srujanbharadwajs29-max',
  githubUrl: 'https://github.com/srujanbharadwajs29-max',
  githubReposUrl: 'https://github.com/srujanbharadwajs29-max?tab=repositories',
  githubApiUrl: 'https://api.github.com/users/srujanbharadwajs29-max/repos?per_page=100',
  avatarUrl: 'https://avatars.githubusercontent.com/u/235712295?v=4',
  heroIntro:
    "I'm a Computer Science and Engineering student specializing in Artificial Intelligence. I enjoy exploring technology, developing software and experimenting with innovative ideas that solve real-world problems. My interests include Artificial Intelligence, Machine Learning, Software Development and Full Stack Development.",
  aboutMe:
    "I'm an enthusiastic Computer Science and Engineering student with an interest in Artificial Intelligence and modern software development. I enjoy building practical projects, learning emerging technologies and turning creative ideas into working applications.",
  philosophy: 'Learn → Build → Experiment → Improve',
} as const

export interface SkillItem {
  name: string
  category: SkillCategory
  summary: string
  accent: 'cyan' | 'mint' | 'purple'
}

export type SkillCategory =
  | 'Programming Languages'
  | 'Web Development'
  | 'AI and Machine Learning'
  | 'Databases'
  | 'Frameworks and Tools'

export const SKILL_CATEGORIES: {
  id: SkillCategory
  label: string
  code: string
  accent: 'cyan' | 'mint' | 'purple'
  skills: SkillItem[]
}[] = [
  {
    id: 'Programming Languages',
    label: 'Programming Languages',
    code: '01',
    accent: 'cyan',
    skills: [
      {
        name: 'Python',
        category: 'Programming Languages',
        summary:
          'Primary language for AI, machine learning pipelines, data science notebooks, computer vision, and Streamlit applications.',
        accent: 'cyan',
      },
      {
        name: 'Java',
        category: 'Programming Languages',
        summary:
          'Object-oriented desktop software development with Swing GUIs, JDBC connectivity, and academic management systems.',
        accent: 'cyan',
      },
    ],
  },
  {
    id: 'Web Development',
    label: 'Web Development',
    code: '02',
    accent: 'purple',
    skills: [
      {
        name: 'HTML',
        category: 'Web Development',
        summary:
          'Semantic document structure for responsive web applications and multi-role college platforms.',
        accent: 'purple',
      },
      {
        name: 'CSS',
        category: 'Web Development',
        summary:
          'Modern responsive layouts, styling systems, and clean visual interfaces across desktop and mobile screens.',
        accent: 'purple',
      },
      {
        name: 'React',
        category: 'Web Development',
        summary:
          'Component-driven interactive frontends powering AI web apps, real-time dashboards, and diagnostic tools.',
        accent: 'purple',
      },
    ],
  },
  {
    id: 'AI and Machine Learning',
    label: 'AI and Machine Learning',
    code: '03',
    accent: 'mint',
    skills: [
      {
        name: 'PyTorch',
        category: 'AI and Machine Learning',
        summary:
          'Deep learning framework used for training, calibrating, evaluating, and deploying vision ensemble models.',
        accent: 'mint',
      },
      {
        name: 'OpenCV',
        category: 'AI and Machine Learning',
        summary:
          'Computer vision preprocessing and camera-based image analysis for detection and medical imaging workflows.',
        accent: 'mint',
      },
      {
        name: 'CNN',
        category: 'AI and Machine Learning',
        summary:
          'Convolutional neural networks applied to leaf species identification and visual pattern classification tasks.',
        accent: 'mint',
      },
      {
        name: 'MobileNetV3',
        category: 'AI and Machine Learning',
        summary:
          'Lightweight efficient vision backbone fine-tuned as part of the calibrated AI skin lesion diagnosis ensemble.',
        accent: 'mint',
      },
      {
        name: 'EfficientNet',
        category: 'AI and Machine Learning',
        summary:
          'Compound-scaled convolutional architecture paired in ensemble modeling for accurate dermoscopic classification.',
        accent: 'mint',
      },
    ],
  },
  {
    id: 'Databases',
    label: 'Databases',
    code: '04',
    accent: 'cyan',
    skills: [
      {
        name: 'MySQL',
        category: 'Databases',
        summary:
          'Relational database storage connected via JDBC for ATM banking transactions, student records, and role-based platforms.',
        accent: 'cyan',
      },
    ],
  },
  {
    id: 'Frameworks and Tools',
    label: 'Frameworks and Tools',
    code: '05',
    accent: 'purple',
    skills: [
      {
        name: 'Streamlit',
        category: 'Frameworks and Tools',
        summary:
          'Rapid interactive Python web apps for Smart Parking forecasting dashboards and AI skin lesion research prototypes.',
        accent: 'purple',
      },
    ],
  },
]

export type ProjectCategory =
  | 'All'
  | 'AI & ML'
  | 'Full Stack & Web'
  | 'Java & Desktop'
  | 'Public GitHub Repos'

export type ProjectArtworkKey =
  | 'parking'
  | 'atm'
  | 'student'
  | 'mentor'
  | 'fire'
  | 'leaf'
  | 'skin'
  | 'house'
  | 'ewaste'
  | 'hydro'
  | 'krishi'
  | 'cloud'

export interface GitHubRepoSummary {
  name: string
  description: string | null
  language: string | null
  html_url: string
  homepage: string | null
  topics: string[]
  stargazers_count: number
  forks_count: number
  updated_at: string
  default_branch: string
}

export interface PortfolioProject {
  id: string
  title: string
  featured: boolean
  category: Exclude<ProjectCategory, 'All' | 'Public GitHub Repos'>
  description: string
  technologies: string[]
  repoName?: string
  repoUrl?: string
  liveDemoUrl?: string
  demoVideoUrl?: string
  previewImageUrl?: string
  artwork: ProjectArtworkKey
  sourceLabel: 'GitHub Repository' | 'Live Demo + Repo' | 'Profile README'
  stars?: number
  updatedAt?: string
}

// Verified public repositories snapshot fetched from:
// https://api.github.com/users/srujanbharadwajs29-max/repos?per_page=100
export const VERIFIED_PROJECTS: PortfolioProject[] = [
  {
    id: 'smart-parking-predictor',
    title: 'Smart Parking Predictor',
    featured: true,
    category: 'AI & ML',
    description:
      'End-to-end predictive urban intelligence platform designed to forecast parking zone occupancy, monitor slot availability, reduce traffic congestion, and recommend alternative parking spaces.',
    technologies: ['Python', 'Machine Learning', 'Streamlit', 'XGBoost', 'LightGBM', 'CatBoost', 'Plotly'],
    repoName: 'Smart-Parking-Predictor',
    repoUrl: 'https://github.com/srujanbharadwajs29-max/Smart-Parking-Predictor',
    liveDemoUrl: 'https://smart-parking-predictor-eight.vercel.app',
    demoVideoUrl: 'https://drive.google.com/file/d/1BUC1XkJ143zZGLMILWWaSTmrWXzBgaTI/view?usp=sharing',
    artwork: 'parking',
    sourceLabel: 'Live Demo + Repo',
  },
  {
    id: 'atm-management-system',
    title: 'ATM Management System',
    featured: true,
    category: 'Java & Desktop',
    description:
      'Standalone Java Swing desktop banking application managing secure login authentication, balance enquiry, deposit, withdrawal, and fund transfer backed by MySQL via JDBC.',
    technologies: ['Java', 'Java Swing', 'JDBC', 'MySQL'],
    repoName: 'ATM-GUI-Mini-Project',
    repoUrl: 'https://github.com/srujanbharadwajs29-max/ATM-GUI-Mini-Project',
    artwork: 'atm',
    sourceLabel: 'GitHub Repository',
  },
  {
    id: 'student-management-system',
    title: 'Student Management System',
    featured: true,
    category: 'Java & Desktop',
    description:
      'Student records, marks, attendance and role-based access management system listed in my GitHub profile README.',
    technologies: ['Java', 'MySQL'],
    artwork: 'student',
    sourceLabel: 'Profile README',
  },
  {
    id: 'mentor-mentee-platform',
    title: 'Mentor–Mentee Platform',
    featured: true,
    category: 'Full Stack & Web',
    description:
      'A college platform connecting mentors, mentees, administrators and parents, listed in my GitHub profile README.',
    technologies: ['HTML', 'CSS', 'Java', 'MySQL'],
    artwork: 'mentor',
    sourceLabel: 'Profile README',
  },
  {
    id: 'fire-detection-system',
    title: 'Fire Detection System',
    featured: true,
    category: 'AI & ML',
    description:
      'Camera-based fire detection using computer vision techniques, listed in my GitHub profile README.',
    technologies: ['Python', 'OpenCV', 'Deep Learning'],
    artwork: 'fire',
    sourceLabel: 'Profile README',
  },
  {
    id: 'leaf-classification',
    title: 'Leaf Classification',
    featured: true,
    category: 'AI & ML',
    description:
      'Image classification system trained to identify different types of leaves, listed in my GitHub profile README.',
    technologies: ['Python', 'Deep Learning', 'CNN'],
    artwork: 'leaf',
    sourceLabel: 'Profile README',
  },
  {
    id: 'ai-skin-lesion-diagnosis',
    title: 'AI Skin Lesion Diagnosis',
    featured: true,
    category: 'AI & ML',
    description:
      'Calibrated AI skin lesion screening-support prototype combining a lightweight PyTorch ensemble (MobileNetV3 & EfficientNet) with Grad-CAM explainability, FastAPI backend, React frontend, and Streamlit app.',
    technologies: ['PyTorch', 'MobileNetV3', 'EfficientNet', 'OpenCV', 'React', 'FastAPI', 'Streamlit'],
    repoName: 'Skin-leison-Dermascopic-image-Detection',
    repoUrl: 'https://github.com/srujanbharadwajs29-max/Skin-leison-Dermascopic-image-Detection',
    liveDemoUrl: 'https://skin-lesion-detection-five.vercel.app',
    previewImageUrl:
      'https://raw.githubusercontent.com/srujanbharadwajs29-max/Skin-leison-Dermascopic-image-Detection/main/public/Dermascopic.png',
    artwork: 'skin',
    sourceLabel: 'Live Demo + Repo',
  },
  {
    id: 'ai-house-planner',
    title: 'AI House Planner',
    featured: true,
    category: 'AI & ML',
    description:
      'AI-powered house planning with material quality analysis and crack detection concepts, listed in my GitHub profile README.',
    technologies: ['React', 'Python', 'AI', 'Computer Vision'],
    artwork: 'house',
    sourceLabel: 'Profile README',
  },
  {
    id: 'e-waste-exchange-platform',
    title: 'E-Waste Exchange Platform',
    featured: true,
    category: 'Full Stack & Web',
    description:
      'A digital platform concept connecting consumers for responsible electronic waste exchange, listed in my GitHub profile README.',
    technologies: ['Web Development', 'Software Engineering'],
    artwork: 'ewaste',
    sourceLabel: 'Profile README',
  },
  // Additional verified public repositories returned directly by GitHub API
  {
    id: 'smart-hydro-alert',
    title: 'Smart Hydro Alert Network',
    featured: false,
    category: 'Full Stack & Web',
    description:
      'Virtual IoT water monitoring and alert network demonstrating real-time MQTT 3.1.1 publish/subscribe communication, QoS 0/1/2 analysis, Last Will & Testament, and live topology visualization.',
    technologies: ['TypeScript', 'React', 'MQTT', 'WebSockets'],
    repoName: 'Smart-hydro-alert',
    repoUrl: 'https://github.com/srujanbharadwajs29-max/Smart-hydro-alert',
    liveDemoUrl: 'https://smart-hydro-alert.vercel.app',
    artwork: 'hydro',
    sourceLabel: 'Live Demo + Repo',
  },
  {
    id: 'bhashabench-krishi',
    title: 'BhashaBench-Krishi Data Science',
    featured: false,
    category: 'AI & ML',
    description:
      'Bilingual (English & Hindi) NLP machine learning project classifying agricultural questions into subject domains with dataset cleaning, exploratory analysis, and comparative model metrics.',
    technologies: ['Python', 'Jupyter Notebook', 'NLP', 'Machine Learning'],
    repoName: 'BhashaBench-Krishi-Data-Science-project',
    repoUrl: 'https://github.com/srujanbharadwajs29-max/BhashaBench-Krishi-Data-Science-project',
    liveDemoUrl: 'https://bhashabench-krishi-web.vercel.app',
    previewImageUrl:
      'https://raw.githubusercontent.com/srujanbharadwajs29-max/BhashaBench-Krishi-Data-Science-project/main/05_Visualizations/14_model_metrics_comparison.png',
    artwork: 'krishi',
    sourceLabel: 'Live Demo + Repo',
  },
  {
    id: 'cloud-travel-expense-planner',
    title: 'Cloud Travel Expense Planner',
    featured: false,
    category: 'Full Stack & Web',
    description:
      'Responsive static web application for planning trip budgets (transport, accommodation, food, cost per person and per km), served by Nginx on Ubuntu Linux.',
    technologies: ['HTML', 'CSS', 'JavaScript', 'Nginx', 'Ubuntu Linux'],
    repoName: 'Cloud_mini_project',
    repoUrl: 'https://github.com/srujanbharadwajs29-max/Cloud_mini_project',
    artwork: 'cloud',
    sourceLabel: 'GitHub Repository',
  },
]

export const NAV_ITEMS = [
  { id: 'home', label: 'HOME' },
  { id: 'about', label: 'ABOUT' },
  { id: 'skills', label: 'SKILLS' },
  { id: 'projects', label: 'PROJECTS' },
  { id: 'education', label: 'EDUCATION' },
  { id: 'resume', label: 'RESUME' },
  { id: 'contact', label: 'CONTACT' },
] as const
