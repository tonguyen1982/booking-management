<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreBookingRequest;
use App\Http\Requests\UpdateBookingRequest;
use App\Http\Resources\BookingResource;
use App\Services\BookingService;
use Illuminate\Http\JsonResponse;

class BookingController extends Controller
{
    public function __construct(
        private readonly BookingService $bookingService,
    ) {
    }

    /**
     * Store a newly created booking in storage.
     */
    public function store(StoreBookingRequest $request): JsonResponse
    {
        $booking = $this->bookingService->create($request->validated());

        return (new BookingResource($booking))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Update the specified booking in storage.
     */
    public function update(UpdateBookingRequest $request, string $id): BookingResource
    {
        $booking = $this->bookingService->update($id, $request->validated());

        return new BookingResource($booking);
    }

    /**
     * Remove the specified booking from storage.
     */
    public function destroy(string $id): JsonResponse
    {
        $this->bookingService->delete($id);

        return response()->json(status: 204);
    }
}
