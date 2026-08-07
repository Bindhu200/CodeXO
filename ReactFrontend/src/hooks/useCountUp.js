import { useState, useEffect, useRef } from "react";

export function useCountUp(target, duration = 700) {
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

export default useCountUp;
