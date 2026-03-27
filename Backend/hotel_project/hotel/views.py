from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from .models import User, Room, Booking, Feedback, Staff
from .serializers import *
from .permissions import IsAdminOrSuperAdmin
from django.db.models import Q
from rest_framework.views import APIView
from django.utils import timezone
from datetime import datetime
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import CustomTokenObtainPairSerializer

# Register
class RegisterView(viewsets.GenericViewSet):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    @action(detail=False, methods=["post"])
    def register(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response({"msg": "user created", "id": user.id}, status=status.HTTP_201_CREATED)

# Rooms
class RoomViewSet(viewsets.ModelViewSet):
    queryset = Room.objects.all()
    serializer_class = RoomSerializer

    def get_permissions(self):
        return [IsAuthenticated()] 

# Bookings
class BookingViewSet(viewsets.ModelViewSet):
    queryset = Booking.objects.all()
    serializer_class = BookingSerializer

    def perform_create(self, serializer):
        room = serializer.validated_data["room"]
        days = (serializer.validated_data["date_to"] - serializer.validated_data["date_from"]).days or 1
        total = room.price * days
        serializer.save(user=self.request.user, total_amount=total)

# Feedback
class FeedbackViewSet(viewsets.ModelViewSet):
    queryset = Feedback.objects.all()
    serializer_class = FeedbackSerializer

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

# Staff
class StaffViewSet(viewsets.ModelViewSet):
    queryset = Staff.objects.all()
    serializer_class = StaffSerializer
    permission_classes = [IsAdminOrSuperAdmin]

# SIMPLE BOOKING API (NO PAYMENT)
@api_view(['POST'])
@permission_classes([AllowAny])
def save_booking(request):
    try:
        data = request.data
        print("🟩 Received data:", data)  # ✅ Debug print

        # Extract data
        name = data.get("name")
        email = data.get("email")
        phone = data.get("phone")
        check_in = data.get("check_in")
        check_out = data.get("check_out")
        guests = int(data.get("guests", 1))
        room_type = data.get("room_type")

        # Room lookup (optional)
        room = Room.objects.filter(room_type__iexact=room_type).first()
        if not room:
            print("⚠️ Room not found for:", room_type)
            room_price = 0
        else:
            room_price = room.price

        # Calculate total_amount based on days
        check_in_date = datetime.strptime(check_in, "%Y-%m-%d").date()
        check_out_date = datetime.strptime(check_out, "%Y-%m-%d").date()
        days = (check_out_date - check_in_date).days or 1
        total_amount = room_price * days

        # Create booking
        booking = Booking.objects.create(
            name=name,
            email=email,
            phone=phone,
            check_in=check_in_date,
            check_out=check_out_date,
            guests=guests,
            room_type=room_type,  # Save as string
            # total_amount=total_amount,  # Uncomment if field exists in model
        )
        booking.save()

        return Response({
            "message": "Booking saved successfully!",
            "booking_id": booking.id,
            "total_amount": total_amount
        }, status=201)

    except Exception as e:
        print("❌ Exception:", str(e))
        return Response({"error": str(e)}, status=400)


@api_view(['GET'])
@permission_classes([AllowAny])
def get_all_bookings(request):
    bookings = Booking.objects.all().order_by('-id')  # latest first
    serializer = BookingSerializer(bookings, many=True)
    return Response(serializer.data)


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer









@api_view(['POST'])
@permission_classes([AllowAny])
def check_availability(request):
    check_in = request.data.get('checkIn')
    check_out = request.data.get('checkOut')
    guests = request.data.get('guests')
    room_type = request.data.get('room_type')

    print("📅 Incoming Data:", check_in, check_out, room_type)

    check_in_date = datetime.strptime(check_in, "%Y-%m-%d").date()
    check_out_date = datetime.strptime(check_out, "%Y-%m-%d").date()

    # Step 1: Find overlapping bookings
    overlapping_bookings = Booking.objects.filter(
        Q(check_in__lt=check_out_date) & Q(check_out__gt=check_in_date)
    )

    print("🔍 Overlapping bookings before filter:", overlapping_bookings.count())

    # Step 2: Apply room_type filter
    if room_type:
        overlapping_bookings = overlapping_bookings.filter(room_type__icontains=room_type)
        print("🔍 Overlapping bookings after filter:", overlapping_bookings.count())

        total_rooms = Room.objects.filter(status__iexact="available", room_type__icontains=room_type).count()

        booked_count = overlapping_bookings.count()

        print(f"🏨 total_rooms={total_rooms}, booked_count={booked_count}")

        if booked_count < total_rooms:
            available_count = total_rooms - booked_count
            return Response({
                "available": True,
                "message": f"{available_count} {room_type} room(s) available from {check_in} to {check_out}! ✅"
            })
        else:
            return Response({
                "available": False,
                "message": f"❌ Sorry, all {room_type} rooms are booked for selected dates."
            })
    else:
        available_rooms = Room.objects.filter(status="available")
        print("🏨 All available rooms:", available_rooms.count())

        if available_rooms.exists():
            return Response({
                "available": True,
                "message": f"{available_rooms.count()} room(s) available from {check_in} to {check_out}! ✅"
            })
        else:
            return Response({
                "available": False,
                "message": "❌ Sorry, no rooms available for selected dates."
            })







class StaffViewSet(viewsets.ModelViewSet):
    queryset = Staff.objects.all().order_by('-id')
    serializer_class = StaffSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
