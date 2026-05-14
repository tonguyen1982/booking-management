<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ListRoomsRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
            'keyword' => ['nullable', 'string', 'max:255'],
            'start_time' => ['nullable', 'date', 'required_with:end_time'],
            'end_time' => ['nullable', 'date', 'required_with:start_time', 'after:start_time'],
        ];
    }

    /**
     * Get the validated per-page value.
     */
    public function perPage(): int
    {
        return (int) ($this->validated('per_page') ?? 10);
    }

    /**
     * Get the validated keyword filter.
     */
    public function keyword(): ?string
    {
        $keyword = $this->validated('keyword');

        return is_string($keyword) && $keyword !== '' ? $keyword : null;
    }

    /**
     * Get the validated availability start time.
     */
    public function startTime(): ?string
    {
        $startTime = $this->validated('start_time');

        return is_string($startTime) && $startTime !== '' ? $startTime : null;
    }

    /**
     * Get the validated availability end time.
     */
    public function endTime(): ?string
    {
        $endTime = $this->validated('end_time');

        return is_string($endTime) && $endTime !== '' ? $endTime : null;
    }
}
