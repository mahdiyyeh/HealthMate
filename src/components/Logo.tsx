import logoImage from "@/assets/healthmate-logo.png";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
}

const Logo = ({ size = "md", showText = false }: LogoProps) => {
  const sizeClasses = {
    sm: "h-8 w-8",
    md: "h-10 w-10",
    lg: "h-16 w-16",
  };

  return (
    <div className="flex items-center gap-2">
      <img
        src={logoImage}
        alt="HealthMate Logo"
        className={`${sizeClasses[size]} object-contain`}
      />
      {showText && (
        <span className="font-semibold text-foreground text-lg">HealthMate</span>
      )}
    </div>
  );
};

export default Logo;
