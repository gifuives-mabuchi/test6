import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Button,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
} from '@mui/material';
import { Add, Edit, Delete } from '@mui/icons-material';
import { clientApi } from '../services/api';
import { format } from 'date-fns';

export default function ClientPage() {
  const { data: clientData, isLoading } = useQuery({
    queryKey: ['clients'],
    queryFn: () => clientApi.getAll(false),
  });

  const clients = clientData?.data || [];

  const getCareLevelLabel = (level: string) => {
    const labels: any = {
      SUPPORT_1: '要支援1',
      SUPPORT_2: '要支援2',
      CARE_1: '要介護1',
      CARE_2: '要介護2',
      CARE_3: '要介護3',
      CARE_4: '要介護4',
      CARE_5: '要介護5',
    };
    return labels[level] || level;
  };

  const getCareLevelColor = (level: string) => {
    if (level.includes('SUPPORT')) return 'info';
    if (level.includes('CARE_1') || level.includes('CARE_2')) return 'success';
    if (level.includes('CARE_3') || level.includes('CARE_4')) return 'warning';
    if (level.includes('CARE_5')) return 'error';
    return 'default';
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">利用者管理</Typography>
        <Button variant="contained" startIcon={<Add />}>
          新規利用者登録
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>利用者番号</TableCell>
              <TableCell>氏名</TableCell>
              <TableCell>年齢</TableCell>
              <TableCell>介護度</TableCell>
              <TableCell>住所</TableCell>
              <TableCell>連絡先</TableCell>
              <TableCell>認定期限</TableCell>
              <TableCell>状態</TableCell>
              <TableCell>操作</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {clients.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} align="center">
                  {isLoading ? '読み込み中...' : '利用者が登録されていません'}
                </TableCell>
              </TableRow>
            ) : (
              clients.map((c: any) => (
                <TableRow key={c.id}>
                  <TableCell>{c.clientNumber}</TableCell>
                  <TableCell>{c.name}</TableCell>
                  <TableCell>{c.age}歳</TableCell>
                  <TableCell>
                    <Chip
                      label={getCareLevelLabel(c.careLevel)}
                      color={getCareLevelColor(c.careLevel)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {c.address.city} {c.address.street}
                  </TableCell>
                  <TableCell>{c.phone}</TableCell>
                  <TableCell>
                    {format(new Date(c.certificationValidUntil), 'yyyy/MM/dd')}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={c.isActive ? '契約中' : '終了'}
                      color={c.isActive ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton size="small">
                      <Edit fontSize="small" />
                    </IconButton>
                    <IconButton size="small" color="error">
                      <Delete fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
