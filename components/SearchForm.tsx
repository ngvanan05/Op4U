"use client";

import { useState } from "react";
import { AGE_MAX, AGE_MIN } from "../lib/types";

export interface SearchFormValues {
  age: number;
  province: string | null;
  description: string;
}

interface SearchFormProps {
  onSubmit: (values: SearchFormValues) => void;
  apiKey: string;
  onApiKeyChange: (value: string) => void;
  disabled?: boolean;
}

export default function SearchForm({ onSubmit, apiKey, onApiKeyChange, disabled }: SearchFormProps) {
  const [age, setAge] = useState("");
  const [province, setProvince] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!age) {
      setError("Vui lòng nhập tuổi để Op4U tìm đúng cơ hội cho bạn.");
      return;
    }
    const ageNum = Number(age);
    if (!Number.isInteger(ageNum) || ageNum < AGE_MIN || ageNum > AGE_MAX) {
      setError(`Tuổi không hợp lệ. Vui lòng nhập số nguyên từ ${AGE_MIN} đến ${AGE_MAX}.`);
      return;
    }
    if (!description.trim()) {
      setError("Vui lòng kể một chút về hoàn cảnh của bạn.");
      return;
    }

    setError(null);
    onSubmit({ age: ageNum, province: province.trim() || null, description: description.trim() });
  }

  const inputClasses =
    "w-full rounded-md border border-hairline-strong bg-surface-card px-base py-sm font-sans text-body-md text-ink placeholder:text-muted-soft focus:border-2 focus:border-ink focus:outline-none disabled:opacity-60";
  const labelClasses = "flex flex-col gap-xxs text-left font-sans text-body-sm text-body-strong";

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-base rounded-xl border border-hairline bg-surface-card p-lg text-left shadow-soft"
    >
      <label className={labelClasses}>
        <span>
          Tuổi <span aria-hidden="true">*</span>
        </span>
        <input
          type="number"
          value={age}
          onChange={(e) => setAge(e.target.value)}
          min={AGE_MIN}
          max={AGE_MAX}
          required
          disabled={disabled}
          className={inputClasses}
        />
      </label>

      <label className={labelClasses}>
        Tỉnh/thành (tùy chọn)
        <input
          type="text"
          value={province}
          onChange={(e) => setProvince(e.target.value)}
          placeholder="VD: Hồ Chí Minh"
          disabled={disabled}
          className={inputClasses}
        />
      </label>

      <label className={labelClasses}>
        Kể về bạn — đang học/làm gì, đang tìm cơ hội gì?
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="VD: Mình 22 tuổi, học Công nghệ thông tin, vừa tốt nghiệp, tiếng Anh IELTS 6.5, muốn tìm học bổng thạc sĩ hoặc cơ hội thực tập ngành AI."
          rows={4}
          required
          disabled={disabled}
          className={`${inputClasses} resize-none`}
        />
      </label>

      <div className="flex flex-col gap-xxs">
        <label className={labelClasses}>
          API key Gemini
          <input
            type="password"
            autoComplete="off"
            spellCheck={false}
            aria-describedby="gemini-key-help"
            value={apiKey}
            onChange={(e) => onApiKeyChange(e.target.value)}
            disabled={disabled}
            className={inputClasses}
          />
        </label>
        <p id="gemini-key-help" className="font-sans text-caption text-muted-soft">
          Key chỉ lưu trong tab này sau khi bạn tìm kiếm.{" "}
          <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="underline">
            Lấy key ở Google AI Studio
          </a>
        </p>
      </div>

      {error && (
        <p role="alert" className="font-sans text-body-sm text-semantic-error">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={disabled}
        className="mt-xxs h-10 rounded-pill bg-primary px-lg font-sans text-button text-on-primary transition-all duration-200 hover:bg-primary-active active:scale-[0.98] disabled:opacity-60"
      >
        Tìm cơ hội
      </button>

      <p className="text-center font-sans text-caption text-muted-soft">Thông tin tìm kiếm chỉ dùng trong phiên này.</p>
    </form>
  );
}
