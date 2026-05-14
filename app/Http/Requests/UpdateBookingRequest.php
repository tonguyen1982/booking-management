<?php

namespace App\Http\Requests;

use App\Repositories\Contracts\BookingRepositoryInterface;
use Illuminate\Contracts\Validation\Validator as ValidatorContract;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Validator;

class UpdateBookingRequest extends FormRequest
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
            'room_id' => ['required', 'uuid', 'exists:rooms,id'],
            'user_name' => ['required', 'string', 'max:255'],
            'start_time' => ['required', 'date'],
            'end_time' => ['required', 'date', 'after:start_time'],
        ];
    }

    /**
     * Configure the validator instance.
     */
    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            /** @var BookingRepositoryInterface $bookings */
            $bookings = app(BookingRepositoryInterface::class);
            $bookingId = (string) $this->route('id');

            if ($bookings->hasOverlappingBooking(
                (string) $this->input('room_id'),
                (string) $this->input('start_time'),
                (string) $this->input('end_time'),
                $bookingId
            )) {
                $this->writeValidationLog('overlap_detected', [
                    'actor_id' => Auth::id(),
                    'booking_id' => $bookingId,
                    'payload' => $this->safePayload(),
                ]);

                $validator->errors()->add('room_id', 'The selected room already has an overlapping booking.');
            }
        });
    }

    /**
     * Handle a failed validation attempt.
     */
    protected function failedValidation(ValidatorContract $validator): void
    {
        $this->writeValidationLog('validation_failed', [
            'actor_id' => Auth::id(),
            'booking_id' => (string) $this->route('id'),
            'payload' => $this->safePayload(),
            'errors' => $validator->errors()->toArray(),
        ]);

        parent::failedValidation($validator);
    }

    /**
     * Write a booking validation log entry.
     *
     * @param array<string, mixed> $context
     */
    private function writeValidationLog(string $action, array $context = []): void
    {
        Log::channel('booking')->warning("Booking {$action}", $context);
    }

    /**
     * Get a safe subset of payload data for logs.
     *
     * @return array<string, mixed>
     */
    private function safePayload(): array
    {
        return $this->only([
            'room_id',
            'user_name',
            'start_time',
            'end_time',
        ]);
    }
}
