import type { Config } from "tailwindcss";

const plugins: NonNullable<Config["plugins"]> = [];
try {
  plugins.push(require("tailwindcss-animate"));
} catch {
  // Fallback when node_modules is not installed locally (e.g. editor IntelliSense)
}

const config: Config = {
    darkMode: ["class"],
    content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
    "*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
  	extend: {
  		fontFamily: {
  			sans: ["var(--font-sans)", "system-ui", "sans-serif"],
  			display: ["var(--font-display)", "var(--font-sans)", "system-ui", "sans-serif"],
  		},
  		colors: {
  			brand: {
				DEFAULT: "#0A3A44",
				50: "#F0FDFB",
				100: "#CCFBF4",
				200: "#99F6E8",
				300: "#5EEAD8",
				400: "#2DD4BF",
				500: "#14B8A6",
				600: "#0D9488",
				700: "#0F6D6B",
				800: "#0A3A44",
				900: "#062129",
				950: "#031015",
  			},
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			},
  			sidebar: {
  				DEFAULT: 'hsl(var(--sidebar-background))',
  				foreground: 'hsl(var(--sidebar-foreground))',
  				primary: 'hsl(var(--sidebar-primary))',
  				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
  				accent: 'hsl(var(--sidebar-accent))',
  				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
  				border: 'hsl(var(--sidebar-border))',
  				ring: 'hsl(var(--sidebar-ring))'
  			}
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		keyframes: {
  			'accordion-down': {
  				from: {
  					height: '0'
  				},
  				to: {
  					height: 'var(--radix-accordion-content-height)'
  				}
  			},
  			'accordion-up': {
  				from: {
  					height: 'var(--radix-accordion-content-height)'
  				},
  				to: {
  					height: '0'
  				}
  			},
  			'gradient-x': {
  				'0%, 100%': { backgroundPosition: '0% 50%' },
  				'50%': { backgroundPosition: '100% 50%' },
  			},
  			'float-slow': {
  				'0%, 100%': { transform: 'translateY(0px) translateX(0px)' },
  				'50%': { transform: 'translateY(-14px) translateX(6px)' },
  			},
  			'pulse-glow': {
  				'0%, 100%': { opacity: '0.45', transform: 'scale(1)' },
  				'50%': { opacity: '0.8', transform: 'scale(1.06)' },
  			},
  			'hero-enter': {
  				from: { opacity: '0', transform: 'translateY(16px)' },
  				to: { opacity: '1', transform: 'translateY(0)' },
  			},
  			'progress-fill': {
  				from: { transform: 'scaleX(0)' },
  				to: { transform: 'scaleX(1)' },
  			},
  			'shine': {
  				from: { transform: 'translateX(-120%) skewX(-20deg)' },
  				to: { transform: 'translateX(220%) skewX(-20deg)' },
  			},
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out',
  			'gradient-x': 'gradient-x 8s ease infinite',
  			'float-slow': 'float-slow 7s ease-in-out infinite',
  			'pulse-glow': 'pulse-glow 5s ease-in-out infinite',
  			'hero-enter': 'hero-enter 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards',
  			'progress-fill': 'progress-fill 5s linear forwards',
  			'shine': 'shine 0.9s ease-in-out',
  		}
  	}
  },
  plugins,
};
export default config;
