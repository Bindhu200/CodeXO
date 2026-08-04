import "./Input.css";

function Input({
    label,
    type = "text",
    placeholder,
    value,
    onChange,
    name,
    required = false
}) {
    return (
        <div className="input-group-modern">
            {label && <label htmlFor={name}>{label}</label>}
            <input
                id={name}
                type={type}
                name={name}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                required={required}
            />
        </div>
    );
}

export default Input;
