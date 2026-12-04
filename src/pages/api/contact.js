import type { APIRoute } from "astro";
import { RESEND_API_KEY, CONTACT_TO_EMAIL } from "astro:env/server";
import { Resend } from "resend";

export const prerender = false;

export const POST: APIRoute = async ({ request, redirect }) => {
    let formData: FormData;

    try {
        formData = await request.formData();
    } catch (error) {
        console.error("Unable to read contact form data", error);
        return redirect("/error", 303);
    }

    if (formData.get("website")) {
        return redirect("/thanks", 303);
    }

    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (
        !name ||
        !emailLooksValid ||
        !message ||
        name.length > 100 ||
        message.length > 2000
    ) {
        return redirect("/error", 303);
    }

    if (!RESEND_API_KEY || !CONTACT_TO_EMAIL) {
        console.error("Missing RESEND_API_KEY or CONTACT_TO_EMAIL");
        return redirect("/error", 303);
    }

    try {
        const resend = new Resend(RESEND_API_KEY);
        const { error } = await resend.emails.send({
            from: "Website Contact <onboarding@resend.dev>",
            to: CONTACT_TO_EMAIL,
            replyTo: email,
            subject: "New website contact message",
            text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
        });

        if (error) {
            console.error("Resend rejected contact message", error);
            return redirect("/error", 303);
        }
    } catch (error) {
        console.error("Unable to send contact message", error);
        return redirect("/error", 303);
    }

    return redirect("/thanks", 303);
};
