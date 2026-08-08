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
  disabled?: boolean;
}

export default function SearchForm({ onSubmit, disabled }: SearchFormProps) {
  const [age, setAge] = useState("");
  const [province, setProvince] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const ageNum = Number(age);
    if (!age || !Number.isInteger(ageNum) || ageNum < AGE_MIN || ageNum > AGE_MAX) {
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

  return (
    <form onSubmit={handleSubmit} className="search-form">
      <label>
        Tuổi <span aria-hidden="true">*</span>
        <input
          type="number"
          value={age}
          onChange={(e) => setAge(e.target.value)}
          min={AGE_MIN}
          max={AGE_MAX}
          required
          disabled={disabled}
        />
      </label>

      <label>
        Tỉnh/thành (tùy chọn)
        <input
          type="text"
          value={province}
          onChange={(e) => setProvince(e.target.value)}
          placeholder="VD: Hồ Chí Minh"
          disabled={disabled}
        />
      </label>

      <label>
        Kể về bạn — đang học/làm gì, đang tìm cơ hội gì?
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="VD: Học CNTT, đã tốt nghiệp, muốn tìm học bổng thạc sĩ hoặc cơ hội thực tập"
          rows={4}
          required
          disabled={disabled}
        />
      </label>

      {error && (
        <p role="alert" className="search-form-error">
          {error}
        </p>
      )}

      <button type="submit" disabled={disabled}>
        Tìm cơ hội
      </button>
    </form>
  );
}
