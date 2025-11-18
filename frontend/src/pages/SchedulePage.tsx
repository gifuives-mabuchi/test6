import { useState } from 'react';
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
import { scheduleApi, staffApi, clientApi } from '../services/api';
import { format } from 'date-fns';

export default function SchedulePage() {
  const [selectedDate, setSelectedDate] = useState(new Date());

  const { data: schedulesData, isLoading } = useQuery({
    queryKey: ['schedules', selectedDate],
    queryFn: () =>
      scheduleApi.getAll({
        dateFrom: selectedDate,
        dateTo: selectedDate,
      }),
  });

  const { data: staffData } = useQuery({
    queryKey: ['staff'],
    queryFn: () => staffApi.getAll(true),
  });

  const { data: clientData } = useQuery({
    queryKey: ['clients'],
    queryFn: () => clientApi.getAll(true),
  });

  const schedules = schedulesData?.data || [];
  const staff = staffData?.data || [];
  const clients = clientData?.data || [];

  const getStaffName = (staffId: string) => {
    const s = staff.find((s: any) => s.id === staffId);
    return s?.name || '不明';
  };

  const getClientName = (clientId: string) => {
    const c = clients.find((c: any) => c.id === clientId);
    return c?.name || '不明';
  };

  const getStatusColor = (status: string) => {
    const colors: any = {
      SCHEDULED: 'primary',
      IN_PROGRESS: 'warning',
      COMPLETED: 'success',
      CANCELLED: 'error',
    };
    return colors[status] || 'default';
  };

  const getStatusLabel = (status: string) => {
    const labels: any = {
      SCHEDULED: '予定',
      IN_PROGRESS: '実施中',
      COMPLETED: '完了',
      CANCELLED: 'キャンセル',
      EMERGENCY_CANCELLED: '緊急キャンセル',
    };
    return labels[status] || status;
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">スケジュール管理</Typography>
        <Button variant="contained" startIcon={<Add />}>
          新規スケジュール
        </Button>
      </Box>

      <Box display="flex" gap={2} mb={3}>
        <input
          type="date"
          value={format(selectedDate, 'yyyy-MM-dd')}
          onChange={(e) => setSelectedDate(new Date(e.target.value))}
          style={{
            padding: '10px',
            fontSize: '16px',
            borderRadius: '4px',
            border: '1px solid #ccc',
          }}
        />
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>時間</TableCell>
              <TableCell>職員</TableCell>
              <TableCell>利用者</TableCell>
              <TableCell>サービス種別</TableCell>
              <TableCell>時間区分</TableCell>
              <TableCell>ステータス</TableCell>
              <TableCell>違反</TableCell>
              <TableCell>操作</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {schedules.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  スケジュールがありません
                </TableCell>
              </TableRow>
            ) : (
              schedules.map((schedule: any) => (
                <TableRow key={schedule.id}>
                  <TableCell>
                    {schedule.startTime} - {schedule.endTime}
                  </TableCell>
                  <TableCell>{getStaffName(schedule.staffId)}</TableCell>
                  <TableCell>{getClientName(schedule.clientId)}</TableCell>
                  <TableCell>{schedule.serviceType}</TableCell>
                  <TableCell>{schedule.serviceDuration}</TableCell>
                  <TableCell>
                    <Chip
                      label={getStatusLabel(schedule.status)}
                      color={getStatusColor(schedule.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {schedule.ruleViolations.length > 0 && (
                      <Chip
                        label={`${schedule.ruleViolations.length}件`}
                        color="error"
                        size="small"
                      />
                    )}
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

      {isLoading && (
        <Box display="flex" justifyContent="center" mt={4}>
          <Typography>読み込み中...</Typography>
        </Box>
      )}
    </Box>
  );
}
