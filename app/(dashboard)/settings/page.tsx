import { MaterialPageHeader, MaterialPageContainer, MaterialCard, MaterialCardWithHeader } from "@/components/material";
import { requireAdminUser } from "@/lib/auth/session";
import { OwnerProfileForm } from "@/components/settings/owner-profile-form";
import { CardContent } from "@mui/material";
import { ADMIN_ROLES } from "@/types";

export default async function SettingsPage() {
  const user = await requireAdminUser();
  const subtitle =
    user.role === ADMIN_ROLES.SUPER_ADMIN
      ? "Manage your platform admin identity while owner business settings remain isolated in the owner workspace."
      : "Manage admin profile details, role visibility, and notification preferences.";

  return (
    <MaterialPageContainer>
      <MaterialPageHeader
        title="Settings"
        subtitle={subtitle}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        {/* Admin Profile Card */}
        <MaterialCardWithHeader
          title="Profile"
          subtitle="Your account information"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <p style={{ fontWeight: 500 }}>{user.fullName}</p>
              <p style={{ fontSize: '0.875rem', color: '#666' }}>{user.email}</p>
            </div>
            <div>
              <p style={{ fontSize: '0.875rem', color: '#999' }}>Role</p>
              <p style={{ fontWeight: 500, textTransform: 'capitalize' }}>{user.role.replace('_', ' ')}</p>
            </div>
          </div>
        </MaterialCardWithHeader>

        {/* Preferences Card */}
        <MaterialCardWithHeader
          title="Preferences"
          subtitle="Notification and display settings"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input type="checkbox" defaultChecked disabled />
              <span>Email notifications</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input type="checkbox" defaultChecked disabled />
              <span>Booking alerts</span>
            </label>
          </div>
        </MaterialCardWithHeader>
      </div>

      {/* Owner Profile Section - Only for owners */}
      {user.role === ADMIN_ROLES.OWNER && (
        <div style={{ marginTop: '32px' }}>
          <MaterialCardWithHeader
            title="Business Details"
            subtitle="Manage your business information and contact details"
          >
            <OwnerProfileForm user={user} />
          </MaterialCardWithHeader>
        </div>
      )}
    </MaterialPageContainer>
  );
}
