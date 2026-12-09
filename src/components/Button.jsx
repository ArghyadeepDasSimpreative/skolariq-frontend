const Button = ({
  type = "button",
  onClick,             
  label,               
  icon = null,         
  variant = "primary", 
  isLoading = false,   
  disabled = false,  
  className = "",
}) => {
  
  const variants = {
    primary: "c-btn-primary",
    secondary: "c-btn-secondary",
    red: "redBtn",
  };

  const buttonStyles = `btn ${
    variants[variant] || variants.primary
  } ${disabled || isLoading ? "opacity-50 !cursor-not-allowed" : ""} ${className}`;

  // Safe click handler
  const handleClick = (e) => {
    if (disabled || isLoading) return;
    if (onClick) onClick?.(e);
  };

  return (
    <button
      type={type}
      onClick={handleClick}  // Use the safe handler
      disabled={disabled || isLoading}
      className={buttonStyles}
      aria-busy={isLoading}
    >
      {isLoading ? (
        <span className="loader animate-spin w-4 h-4 border-2 border-t-transparent rounded-full"></span>
      ) : (
        icon && <span className={label ? "mr-2" : ""}>{icon}</span>  // Add margin if label exists
      )}
      {label && label}
    </button>
  );
};

export default Button;