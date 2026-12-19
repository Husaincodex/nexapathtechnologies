import type { SVGProps } from "react"

export type TechId =
  | "react"
  | "nextjs"
  | "typescript"
  | "tailwind"
  | "vue"
  | "angular"
  | "nodejs"
  | "python"
  | "go"
  | "laravel"
  | "nestjs"
  | "graphql"
  | "aws"
  | "gcp"
  | "azure"
  | "docker"
  | "kubernetes"
  | "terraform"
  | "postgresql"
  | "mongodb"
  | "mysql"
  | "redis"
  | "supabase"
  | "prisma"
  | "openai"
  | "anthropic"
  | "langchain"
  | "pytorch"
  | "reactnative"
  | "flutter"
  | "swift"
  | "kotlin"

export function TechLogo({ id, className = "w-7 h-7" }: { id: TechId | string; className?: string }) {
  const props: SVGProps<SVGSVGElement> = {
    viewBox: "0 0 24 24",
    fill: "none",
    className,
    "aria-hidden": true,
  }

  switch (id) {
    case "react":
    case "reactnative":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="2.1" fill="#61DAFB" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#61DAFB" strokeWidth="1.4" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#61DAFB" strokeWidth="1.4" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#61DAFB" strokeWidth="1.4" transform="rotate(120 12 12)" />
        </svg>
      )
    case "nextjs":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" className="fill-slate-900 dark:fill-white" />
          <path d="M8.5 16.5V7.5L16.8 18" className="stroke-white dark:stroke-slate-950" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15.5 7.5V13" className="stroke-white dark:stroke-slate-950" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )
    case "typescript":
      return (
        <svg {...props}>
          <rect x="2.5" y="2.5" width="19" height="19" rx="3.5" fill="#3178C6" />
          <path d="M6.5 11H12.5M9.5 11V17.5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M17.5 12.2C17.5 11.4 16.7 11 15.7 11C14.6 11 14 11.6 14 12.4C14 13.3 14.8 13.7 15.8 14C16.9 14.3 17.6 14.7 17.6 15.8C17.6 16.8 16.8 17.5 15.6 17.5C14.5 17.5 13.8 16.9 13.6 16.2" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      )
    case "tailwind":
      return (
        <svg {...props}>
          <path d="M12 6C9.3 6 7.7 7.3 7 10C8 8.7 9.2 8.2 10.5 8.5C11.3 8.7 11.8 9.2 12.4 9.8C13.4 10.8 14.5 12 17 12C19.7 12 21.3 10.7 22 8C21 9.3 19.8 9.8 18.5 9.5C17.7 9.3 17.2 8.8 16.6 8.2C15.6 7.2 14.5 6 12 6ZM7 12C4.3 12 2.7 13.3 2 16C3 14.7 4.2 14.2 5.5 14.5C6.3 14.7 6.8 15.2 7.4 15.8C8.4 16.8 9.5 18 12 18C14.7 18 16.3 16.7 17 14C16 15.3 14.8 15.8 13.5 15.5C12.7 15.3 12.2 14.8 11.6 14.2C10.6 13.2 9.5 12 7 12Z" fill="#38BDF8" />
        </svg>
      )
    case "vue":
      return (
        <svg {...props}>
          <path d="M2.5 4.5H7.2L12 12.8L16.8 4.5H21.5L12 20.5L2.5 4.5Z" fill="#41B883" />
          <path d="M7.2 4.5H10.1L12 7.8L13.9 4.5H16.8L12 12.8L7.2 4.5Z" fill="#34495E" />
        </svg>
      )
    case "angular":
      return (
        <svg {...props}>
          <path d="M12 2.5L20.5 5.6L19.2 16.8L12 21.5L4.8 16.8L3.5 5.6L12 2.5Z" fill="#DD0031" />
          <path d="M12 6.5L7.6 16.5H9.4L10.3 14.2H13.7L14.6 16.5H16.4L12 6.5ZM12 9.6L13.1 12.6H10.9L12 9.6Z" fill="#fff" />
        </svg>
      )
    case "nodejs":
      return (
        <svg {...props}>
          <path d="M12 2.5L20 7.1V16.9L12 21.5L4 16.9V7.1L12 2.5Z" fill="#539E43" />
          <path d="M9.2 15.2V8.8L14.8 15.2V8.8" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case "python":
      return (
        <svg {...props}>
          <path d="M12 3C9.2 3 8.5 4.2 8.5 5.8V8H12.2V8.8H6.5C4.5 8.8 3.2 10.2 3.2 12.2C3.2 14.2 4.4 15.5 6.4 15.5H8V13.2C8 11.4 9.5 10 11.5 10H15C16.2 10 17 9.2 17 8V5.8C17 4.1 15.6 3 12 3Z" fill="#3776AB" />
          <path d="M12 21C14.8 21 15.5 19.8 15.5 18.2V16H11.8V15.2H17.5C19.5 15.2 20.8 13.8 20.8 11.8C20.8 9.8 19.6 8.5 17.6 8.5H16V10.8C16 12.6 14.5 14 12.5 14H9C7.8 14 7 14.8 7 16V18.2C7 19.9 8.4 21 12 21Z" fill="#FFD43B" />
          <circle cx="10.2" cy="5.5" r="0.8" fill="#fff" />
          <circle cx="13.8" cy="18.5" r="0.8" fill="#fff" />
        </svg>
      )
    case "go":
      return (
        <svg {...props}>
          <rect x="2" y="6" width="20" height="12" rx="6" fill="#00ADD8" />
          <path d="M9.8 10.5C8.5 9.8 6.8 10.4 6.5 11.9C6.2 13.4 7.3 14.5 8.8 14.5C10.1 14.5 10.8 13.7 10.9 12.7H8.8" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="15.5" cy="12.2" r="2.2" stroke="#fff" strokeWidth="1.6" />
        </svg>
      )
    case "laravel":
      return (
        <svg {...props}>
          <path d="M4.5 6.5L8.5 4.2L12.5 6.5V11L16.5 8.7L20.5 11V15.5L12.5 20L4.5 15.5V6.5Z" stroke="#FF2D20" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M4.5 6.5L8.5 8.8L12.5 6.5M8.5 8.8V17.7M12.5 11L16.5 13.3L20.5 11M16.5 13.3V17.7" stroke="#FF2D20" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      )
    case "nestjs":
      return (
        <svg {...props}>
          <path d="M12 3C7.5 3 4 6.5 4 11C4 16 8 19.8 12 21C16 19.8 20 16 20 11C20 6.5 16.5 3 12 3Z" fill="#E0234E" />
          <path d="M8.5 14.5L10.5 9.5L13.5 14.5L15.5 9.5" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case "graphql":
      return (
        <svg {...props}>
          <polygon points="12,3 19.8,7.5 19.8,16.5 12,21 4.2,16.5 4.2,7.5" stroke="#E10098" strokeWidth="1.5" />
          <polygon points="12,3.8 19,16 5,16" stroke="#E10098" strokeWidth="1.3" />
          <circle cx="12" cy="3" r="1.5" fill="#E10098" />
          <circle cx="19.8" cy="7.5" r="1.5" fill="#E10098" />
          <circle cx="19.8" cy="16.5" r="1.5" fill="#E10098" />
          <circle cx="12" cy="21" r="1.5" fill="#E10098" />
          <circle cx="4.2" cy="16.5" r="1.5" fill="#E10098" />
          <circle cx="4.2" cy="7.5" r="1.5" fill="#E10098" />
        </svg>
      )
    case "aws":
      return (
        <svg {...props}>
          <path d="M6.5 13.5C5.1 13.5 4 12.4 4 11C4 9.7 5 8.7 6.2 8.5C6.8 6.4 8.7 5 11 5C13.6 5 15.8 6.9 16.1 9.5C17.8 9.7 19 11 19 12.7C19 14.4 17.6 15.8 15.9 15.8H7.2" stroke="#FF9900" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M5 17.5C9.2 20 14.8 20 19 17.3" stroke="#FF9900" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M17.2 16.6L19.4 17.2L18.4 19.3" stroke="#FF9900" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case "gcp":
      return (
        <svg {...props}>
          <path d="M16.5 17H7.2C4.9 17 3 15.1 3 12.8C3 10.7 4.6 8.9 6.7 8.6C7.5 5.9 10 4 12.9 4C16.2 4 19 6.5 19.4 9.8C20.9 10.4 21.8 11.8 21.8 13.4C21.8 15.4 20.1 17 18.1 17" stroke="#4285F4" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="12" cy="12" r="2.6" stroke="#EA4335" strokeWidth="1.6" />
        </svg>
      )
    case "azure":
      return (
        <svg {...props}>
          <path d="M12.5 4L6 18.5H10.5L13.5 11.5L16.5 18.5H20L12.5 4Z" fill="#0078D4" />
          <path d="M4 18.5L9.2 9.5L11.5 13.5L7.5 18.5H4Z" fill="#50E6FF" />
        </svg>
      )
    case "docker":
      return (
        <svg {...props}>
          <rect x="6" y="8" width="3" height="2.6" rx="0.4" fill="#2496ED" />
          <rect x="9.6" y="8" width="3" height="2.6" rx="0.4" fill="#2496ED" />
          <rect x="13.2" y="8" width="3" height="2.6" rx="0.4" fill="#2496ED" />
          <rect x="9.6" y="4.8" width="3" height="2.6" rx="0.4" fill="#2496ED" />
          <path d="M3 12.5H19.2C20.5 12.5 21.3 11.5 21.6 10.4C21.1 10 20 9.9 19.3 10.2C18.9 9 18 8.3 17.2 8.1C16.6 9.3 17 10.7 17.5 11.4H3C3 15.8 6.5 19 11.2 19C16 19 19.6 15.8 20 12.5" stroke="#2496ED" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case "kubernetes":
      return (
        <svg {...props}>
          <polygon points="12,2.5 19.5,6.1 21.3,14.2 16.1,20.7 7.9,20.7 2.7,14.2 4.5,6.1" fill="#326CE5" />
          <circle cx="12" cy="12" r="3.4" stroke="#fff" strokeWidth="1.5" />
          <path d="M12 5.5V8.6M12 15.4V18.5M6.2 9.2L9 10.6M15 13.4L17.8 14.8M17.8 9.2L15 10.6M9 13.4L6.2 14.8" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      )
    case "terraform":
      return (
        <svg {...props}>
          <path d="M4 4.5L9.5 7.7V14L4 10.8V4.5Z" fill="#7B42BC" />
          <path d="M10.5 7.7L16 10.9V17.2L10.5 14V7.7Z" fill="#7B42BC" />
          <path d="M10.5 14.9L16 18.1V21.5L10.5 18.3V14.9Z" fill="#5C4EE5" />
          <path d="M17 10.9L22 8V14.3L17 17.2V10.9Z" fill="#5C4EE5" />
        </svg>
      )
    case "postgresql":
      return (
        <svg {...props}>
          <path d="M12 4C8.2 4 5.5 6.8 5.5 10.5C5.5 13.5 7.4 15.6 9.5 16.5V19.5L12 18L14.5 19.5V16.5C16.6 15.6 18.5 13.5 18.5 10.5C18.5 6.8 15.8 4 12 4Z" stroke="#336791" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="9.8" cy="10" r="1" fill="#336791" />
          <circle cx="14.2" cy="10" r="1" fill="#336791" />
        </svg>
      )
    case "mongodb":
      return (
        <svg {...props}>
          <path d="M12 2.5C12 2.5 17 7.4 17 12.6C17 16.1 14.6 18.6 12 20.5C9.4 18.6 7 16.1 7 12.6C7 7.4 12 2.5 12 2.5Z" fill="#47A248" />
          <path d="M12 6.5V21.5" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      )
    case "mysql":
      return (
        <svg {...props}>
          <ellipse cx="12" cy="6.5" rx="7" ry="2.8" stroke="#00758F" strokeWidth="1.7" />
          <path d="M5 6.5V17.5C5 19 8.1 20.3 12 20.3C15.9 20.3 19 19 19 17.5V6.5" stroke="#00758F" strokeWidth="1.7" />
          <path d="M5 12C5 13.5 8.1 14.8 12 14.8C15.9 14.8 19 13.5 19 12" stroke="#F29111" strokeWidth="1.6" />
        </svg>
      )
    case "redis":
      return (
        <svg {...props}>
          <path d="M12 4L20 7.8L12 11.6L4 7.8L12 4Z" fill="#DC382D" />
          <path d="M4 11.8L12 15.6L20 11.8" stroke="#DC382D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4 15.8L12 19.6L20 15.8" stroke="#DC382D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case "supabase":
      return (
        <svg {...props}>
          <path d="M13.2 21C12.7 21.6 11.7 21.2 11.7 20.4V13.5H5.5C4.5 13.5 4 12.3 4.6 11.5L11.8 3C12.3 2.4 13.3 2.8 13.3 3.6V10.5H19.5C20.5 10.5 21 11.7 20.4 12.5L13.2 21Z" fill="#3ECF8E" />
        </svg>
      )
    case "prisma":
      return (
        <svg {...props}>
          <path d="M12.2 3L4.5 16.8L11.8 20.8L19.5 17.5L12.2 3Z" stroke="#5A67D8" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M12.2 3V20.8" stroke="#5A67D8" strokeWidth="1.5" />
        </svg>
      )
    case "openai":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8.5" stroke="#10A37F" strokeWidth="1.6" />
          <polygon points="12,6.2 17,9.1 17,14.9 12,17.8 7,14.9 7,9.1" stroke="#10A37F" strokeWidth="1.5" />
          <circle cx="12" cy="12" r="2" fill="#10A37F" />
        </svg>
      )
    case "anthropic":
      return (
        <svg {...props}>
          <path d="M7.5 18.5L12 5.5L16.5 18.5" stroke="#D97757" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9.2 14H14.8" stroke="#D97757" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )
    case "langchain":
      return (
        <svg {...props}>
          <circle cx="7" cy="12" r="3" stroke="#10B981" strokeWidth="1.8" />
          <circle cx="17" cy="7" r="3" stroke="#8B5CF6" strokeWidth="1.8" />
          <circle cx="17" cy="17" r="3" stroke="#EC4899" strokeWidth="1.8" />
          <path d="M9.7 10.7L14.3 8.3M9.7 13.3L14.3 15.7" stroke="currentColor" strokeWidth="1.6" className="text-slate-500 dark:text-slate-300" />
        </svg>
      )
    case "pytorch":
      return (
        <svg {...props}>
          <path d="M16.2 6.8C18.5 9.1 18.5 14.9 15.2 18.2C12.2 21.2 7.4 20.6 5.4 17.2C3.6 14.1 4.4 9.8 7.5 7.4L12 3.5V7.5" stroke="#EE4C2C" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="14.5" cy="5.5" r="1.3" fill="#EE4C2C" />
        </svg>
      )
    case "flutter":
      return (
        <svg {...props}>
          <path d="M13.8 3L4.8 12L7.6 14.8L19.4 3H13.8Z" fill="#54C5F8" />
          <path d="M13.8 11.2L9 16L13.8 20.8H19.4L14.6 16L19.4 11.2H13.8Z" fill="#01579B" />
        </svg>
      )
    case "swift":
      return (
        <svg {...props}>
          <rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="#F05138" />
          <path d="M7.5 14.5C11 17 15.5 15.5 17 12C15 13 13 12 11 10C12.5 10.5 14 10 15 8.5C12.5 9.5 10 8.5 8 6.5C9.5 9.5 11.5 11.5 13.5 12.5C11 13 9 12.5 7.5 11.5C7.5 12.8 7.5 13.8 7.5 14.5Z" fill="#fff" />
        </svg>
      )
    case "kotlin":
      return (
        <svg {...props}>
          <polygon points="4,4 20,4 12,12 20,20 4,20" fill="#7F52FF" />
          <polygon points="4,4 12,4 4,12" fill="#E44857" />
        </svg>
      )
    default:
      return (
        <svg {...props}>
          <rect x="4" y="4" width="16" height="16" rx="4" stroke="#0D9488" strokeWidth="1.8" />
          <path d="M9.5 9.5L7 12L9.5 14.5M14.5 9.5L17 12L14.5 14.5M12.8 8.5L11.2 15.5" stroke="#06B6D4" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
  }
}
