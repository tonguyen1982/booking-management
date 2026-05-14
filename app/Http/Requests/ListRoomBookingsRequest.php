<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ListRoomBookingsRequest extends FormRequest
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
        ];
    }

    /**
     * Get the validated per-page value.
     */
    public function perPage(): int
    {
        return (int) ($this->validated('per_page') ?? 10);
    }
}
