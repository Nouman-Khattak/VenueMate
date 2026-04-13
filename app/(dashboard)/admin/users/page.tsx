import { MaterialPageHeader, MaterialPageContainer, MaterialCard } from "@/components/material";
import { StatusBadge } from "@/components/shared/status-badge";
import { requireAdminUser } from "@/lib/auth/session";
import { getAdminUsers } from "@/lib/supabase/data";
import { ProvisionOwnerCard } from "@/components/admin/provision-owner-card";
import { Box } from "@mui/material";

export default async function AdminUsersPage() {
  const user = await requireAdminUser();

  if (user.role !== "super_admin") {
    return (
      <MaterialPageContainer>
        <MaterialCard>
          <Box sx={{ p: 3 }}>
            <p style={{ fontWeight: 600 }}>Only super admins can access this area.</p>
          </Box>
        </MaterialCard>
      </MaterialPageContainer>
    );
  }

  const adminUsers = await getAdminUsers();

  return (
    <MaterialPageContainer>
      <MaterialPageHeader
        title="User Management"
        subtitle="Manage admin users and venue owners."
      />

      <div style={{ display: 'grid', gap: '24px' }}>
        <MaterialCard>
          <Box sx={{ p: 3 }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '16px' }}>Admin Users</h3>
            <div style={{ display: 'grid', gap: '12px' }}>
              {adminUsers.map((adminUser) => (
                <div key={adminUser.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
                  <div>
                    <p style={{ fontWeight: 500 }}>{adminUser.fullName}</p>
                    <p style={{ fontSize: '0.875rem', color: '#666' }}>{adminUser.email}</p>
                  </div>
                  <StatusBadge value={adminUser.isActive ? "active" : "inactive"} />
                </div>
              ))}
            </div>
          </Box>
        </MaterialCard>

        <MaterialCard>
          <Box sx={{ p: 3 }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '16px' }}>New Owner</h3>
            <ProvisionOwnerCard />
          </Box>
        </MaterialCard>
      </div>
    </MaterialPageContainer>
  );
}
