import { AppointmentList } from "@/components/appointments/AppointmentList";
import { useAuth } from "@/contexts/AuthContext";

const Appointments = () => {
  const { userProfile } = useAuth();
  
  // Determine user role for appointment view
  const userRole = userProfile?.role === 'vendor' ? 'vendor' : 'client';

  return (
    <div className="container mx-auto px-4 py-8">
      <AppointmentList userRole={userRole} />
    </div>
  );
};

export default Appointments;