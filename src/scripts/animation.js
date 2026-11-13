
import { gsap } from "gsap";

  const animation = gsap.timeline({
            defaults: {
                duration: 0.6,
                ease: "power2.out"
            }
        });

        animation
            .from("header", {
                y: -30,
                opacity: 0
            })
            .from("main section", {
                y: 50,
                opacity: 0,
                stagger: 0.15
            }, "-=0.2")
            .from("footer", {
                opacity: 0,
                duration: 0.5
            }, "-=0.2");

        // Replay animation
        document.getElementById("Replay").addEventListener("click", () => {
            animation.restart();
        });

        // Toggle dark mode
        document.getElementById("Toggle").addEventListener("click", () => {
            document.documentElement.classList.toggle("dark");
        });



