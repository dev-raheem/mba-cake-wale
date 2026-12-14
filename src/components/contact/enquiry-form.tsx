"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { Copy, Send } from "lucide-react";
import { isWhatsAppConfigured, siteConfig } from "@/config/site";
import { normaliseIndianMobile, validateEmail, validateMobile, validateName, validateRequiredText } from "@/lib/validation";
import { buildEnquiryMessage, whatsappUrl } from "@/lib/whatsapp";
import { Button, ExternalButton } from "@/components/ui/button";
import { Field, fieldAria, inputClasses, Notice } from "@/components/ui/field";
import { WhatsAppIcon } from "@/components/ui/social-icons";

const topics = [
  "Bulk / party order",
  "Corporate gifting",
  "Custom designer cake",
  "Collaboration / partnership",
  "Feedback",
  "Other",
] as const;

type Values = { name: string; phone: string; email: string; topic: string; message: string };
type Errors = Partial<Record<keyof Values, string>>;

function validate(values: Values): Errors {
  const errors: Errors = {
    name: validateName(values.name),
    phone: validateMobile(values.phone),
    email: validateEmail(values.email),
    topic: values.topic ? undefined : "Please choose a topic.",
    message: validateRequiredText(values.message, "your message", { min: 10, max: 1000 }),
  };
  return Object.fromEntries(Object.entries(errors).filter(([, value]) => value)) as Errors;
}

export function EnquiryForm() {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<Values>({ name: "", phone: "", email: "", topic: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [result, setResult] = useState<{ text: string; url: string | null } | null>(null);
  const [copied, setCopied] = useState(false);

  const f = (name: keyof Values) => `${id}-${name}`;
  const update = (name: keyof Values) => (event: { target: { value: string } }) => {
    setValues((current) => ({ ...current, [name]: event.target.value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
    setResult(null);
  };

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    const firstInvalid = Object.keys(nextErrors)[0] as keyof Values | undefined;
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(f(firstInvalid))}`)?.focus();
      return;
    }
    const text = buildEnquiryMessage({ ...values, phone: normaliseIndianMobile(values.phone) ?? values.phone });
    const url = whatsappUrl(text);
    setResult({ text, url });
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={f("name")} label="Your name" error={errors.name}>
          <input {...fieldAria(f("name"), errors.name)} type="text" autoComplete="name" value={values.name} onChange={update("name")} className={`${inputClasses} h-12`} />
        </Field>
        <Field id={f("phone")} label="Mobile number" error={errors.phone}>
          <input
            {...fieldAria(f("phone"), errors.phone)}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="10-digit mobile"
            value={values.phone}
            onChange={update("phone")}
            className={`${inputClasses} h-12`}
          />
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={f("email")} label="Email" optional error={errors.email}>
          <input {...fieldAria(f("email"), errors.email)} type="email" autoComplete="email" value={values.email} onChange={update("email")} className={`${inputClasses} h-12`} />
        </Field>
        <Field id={f("topic")} label="Topic" error={errors.topic}>
          <select {...fieldAria(f("topic"), errors.topic)} value={values.topic} onChange={update("topic")} className={`${inputClasses} h-12 appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%2384611c%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:18px] bg-[right_14px_center] bg-no-repeat pr-10`}>
            <option value="">Select a topic</option>
            {topics.map((topic) => (
              <option key={topic} value={topic}>
                {topic}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field id={f("message")} label="Message" error={errors.message}>
        <textarea
          {...fieldAria(f("message"), errors.message)}
          rows={5}
          value={values.message}
          onChange={update("message")}
          placeholder="Tell us about your occasion, quantity, date or idea…"
          className={`${inputClasses} py-3`}
        />
      </Field>

      {isWhatsAppConfigured ? (
        <Button type="submit" variant="whatsapp" size="lg" className="w-full sm:w-auto">
          <WhatsAppIcon className="size-5" /> Send enquiry on WhatsApp
        </Button>
      ) : (
        <Button type="submit" size="lg" className="w-full sm:w-auto">
          <Send className="size-4" aria-hidden="true" /> Prepare my enquiry
        </Button>
      )}

      <div aria-live="polite">
        {result?.url && (
          <Notice tone="success">
            <p className="font-semibold">WhatsApp has opened with your enquiry.</p>
            <p className="mt-1">Tap <strong>Send</strong> in WhatsApp to deliver it to our team. Didn’t open?</p>
            <ExternalButton href={result.url} variant="whatsapp" size="sm" className="mt-3">
              <WhatsAppIcon className="size-4" /> Open WhatsApp
            </ExternalButton>
          </Notice>
        )}
        {result && !result.url && (
          <Notice tone="warning">
            <p className="font-semibold">Online enquiries are not connected yet.</p>
            <p className="mt-1">
              Please visit one of our outlets{siteConfig.contact.email ? ` or email ${siteConfig.contact.email}` : ""}. You can copy your
              message below.
            </p>
            <Button size="sm" variant="outline" className="mt-3" onClick={() => copy(result.text)}>
              <Copy className="size-4" aria-hidden="true" /> {copied ? "Copied!" : "Copy message"}
            </Button>
            {process.env.NODE_ENV !== "production" && (
              <p className="mt-3 text-xs opacity-80">
                Developer note: set <code>NEXT_PUBLIC_WHATSAPP_NUMBER</code> in <code>.env.local</code> (or in{" "}
                <code>src/config/site.ts</code>) to enable WhatsApp.
              </p>
            )}
          </Notice>
        )}
      </div>
    </form>
  );
}
