import type { APIRoute } from "astro";
import { RESEND_API_KEY, CONTACT_TO_EMAIL } from "astro:env/server";
import { Resend } from "resend";

export const prerender = false;

const escapeHtml = (value: string) =>
    value.replace(/[&<>"']/g, (character) => {
        const entities: Record<string, string> = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        };
        return entities[character]!;
    });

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
            html: `
                <div style="margin:0;padding:36px 16px;background-color:#071325;font-family:Arial,Helvetica,sans-serif;color:#f8fafc;">
                    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;margin:0 auto;border:1px solid #263859;background-color:#111c33;">
                        <tr>
                            <td style="padding:24px 28px;background-color:#0b1528;border-bottom:4px solid #38bdf8;">
                                <p style="margin:0 0 8px;color:#38bdf8;font-size:12px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;">Portfolio contact</p>
                                <h1 style="margin:0;color:#ffffff;font-size:25px;line-height:1.3;">New message received</h1>
                            </td>
                        </tr>
                        <tr>
                            <td style="padding:24px 28px;">
                                <p style="margin:0 0 8px;color:#94a3b8;font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;">From</p>
                                <p style="margin:0 0 20px;color:#ffffff;font-size:16px;font-weight:bold;">${escapeHtml(name)}</p>
                                <p style="margin:0 0 8px;color:#94a3b8;font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;">Email</p>
                                <p style="margin:0 0 24px;font-size:15px;"><a href="mailto:${escapeHtml(email)}" style="color:#38bdf8;text-decoration:none;">${escapeHtml(email)}</a></p>
                                <div style="padding:18px 20px;background-color:#1e293b;border-left:4px solid #facc15;">
                                    <p style="margin:0 0 10px;color:#facc15;font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;">Message</p>
                                    <p style="margin:0;color:#e2e8f0;font-size:15px;line-height:1.7;white-space:pre-wrap;">${escapeHtml(message)}</p>
                                </div>
                            </td>
                        </tr>
                    </table>
                </div>
            `,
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
