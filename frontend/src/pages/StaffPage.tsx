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
import { Add, Edit, Delete, Assessment } from '@mui/icons-material';
import { staffApi } from '../services/api';

export default function StaffPage() {
  const { data: staffData, isLoading } = useQuery({
    queryKey: ['staff'],
    queryFn: () => staffApi.getAll(false),
  });

  const staff = staffData?.data || [];

  const getEmploymentTypeLabel = (type: string) => {
    const labels: any = {
      FULL_TIME: '正社員',
      PART_TIME: 'パート',
      CONTRACT: '契約社員',
      TEMPORARY: '派遣',
    };
    return labels[type] || type;
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">職員管理</Typography>
        <Button variant="contained" startIcon={<Add />}>
          新規職員登録
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>職員番号</TableCell>
              <TableCell>氏名</TableCell>
              <TableCell>メール</TableCell>
              <TableCell>雇用形態</TableCell>
              <TableCell>サ責</TableCell>
              <TableCell>最大訪問数</TableCell>
              <TableCell>パフォーマンス</TableCell>
              <TableCell>状態</TableCell>
              <TableCell>操作</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {staff.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} align="center">
                  {isLoading ? '読み込み中...' : '職員が登録されていません'}
                </TableCell>
              </TableRow>
            ) : (
              staff.map((s: any) => (
                <TableRow key={s.id}>
                  <TableCell>{s.employeeNumber}</TableCell>
                  <TableCell>{s.name}</TableCell>
                  <TableCell>{s.email}</TableCell>
                  <TableCell>
                    {getEmploymentTypeLabel(s.employmentType)}
                  </TableCell>
                  <TableCell>
                    {s.isServiceProvider && (
                      <Chip label="サ責" color="primary" size="small" />
                    )}
                  </TableCell>
                  <TableCell>{s.maxVisitsPerDay}件/日</TableCell>
                  <TableCell>
                    <Chip
                      label={s.performanceScore.toFixed(0)}
                      color={
                        s.performanceScore >= 80
                          ? 'success'
                          : s.performanceScore >= 60
                          ? 'warning'
                          : 'error'
                      }
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={s.isActive ? '稼働中' : '休止'}
                      color={s.isActive ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton size="small">
                      <Assessment fontSize="small" />
                    </IconButton>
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
