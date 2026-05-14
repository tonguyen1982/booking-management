<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ListRoomBookingsRequest;
use App\Http\Requests\ListRoomsRequest;
use App\Http\Requests\StoreRoomRequest;
use App\Http\Requests\UpdateRoomRequest;
use App\Http\Resources\BookingResource;
use App\Http\Resources\RoomResource;
use App\Services\RoomService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class RoomController extends Controller
{
    public function __construct(
        private readonly RoomService $roomService,
    ) {
    }

    /**
     * Display a listing of rooms.
     */
    public function index(ListRoomsRequest $request): AnonymousResourceCollection
    {
        return RoomResource::collection($this->roomService->listRooms(
            $request->perPage(),
            $request->keyword(),
            $request->startTime(),
            $request->endTime()
        ));
    }

    /**
     * Display the specified room.
     */
    public function show(string $id): RoomResource
    {
        return new RoomResource($this->roomService->getRoom($id));
    }

    /**
     * Display the bookings for the specified room.
     */
    public function bookings(ListRoomBookingsRequest $request, string $id): AnonymousResourceCollection
    {
        return BookingResource::collection($this->roomService->listRoomBookings($id, $request->perPage()));
    }

    /**
     * Store a newly created room in storage.
     */
    public function store(StoreRoomRequest $request): JsonResponse
    {
        $room = $this->roomService->createRoom($request->validated());

        return (new RoomResource($room))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Update the specified room in storage.
     */
    public function update(UpdateRoomRequest $request, string $id): RoomResource
    {
        return new RoomResource($this->roomService->updateRoom($id, $request->validated()));
    }

    /**
     * Remove the specified room from storage.
     */
    public function destroy(string $id): JsonResponse
    {
        $this->roomService->deleteRoom($id);

        return response()->json(status: 204);
    }
}
