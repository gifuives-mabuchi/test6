import { useQuery } from '@tanstack/react-query';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  CircularProgress,
} from '@mui/material';
import { People, PersonAdd, CalendarMonth, Warning } from '@mui/icons-material';
import { scheduleApi, staffApi, clientApi } from '../services/api';
import { format } from 'date-fns';

export default function Dashboard() {
  const today = new Date();

  const { data: todaySummary, isLoading: summaryLoading } = useQuery({
    queryKey: ['dailySummary', today],
    queryFn: () => scheduleApi.getDailySummary(today),
  });

  const { data: staffData } = useQuery({
    queryKey: ['staff'],
    queryFn: () => staffApi.getAll(true),
  });

  const { data: clientData } = useQuery({
    queryKey: ['clients'],
    queryFn: () => clientApi.getAll(true),
  });

  const { data: careLevelStats } = useQuery({
    queryKey: ['careLevelStats'],
    queryFn: () => clientApi.getStatsByCareLevel(),
  });

  const summary = todaySummary?.data;
  const staff = staffData?.data || [];
  const clients = clientData?.data || [];

  const statsCards = [
    {
      title: '職員数',
      value: staff.length,
      icon: <People sx={{ fontSize: 40 }} />,
      color: '#1976d2',
    },
    {
      title: '利用者数',
      value: clients.length,
      icon: <PersonAdd sx={{ fontSize: 40 }} />,
      color: '#2e7d32',
    },
    {
      title: '本日の訪問',
      value: summary?.totalVisits || 0,
      icon: <CalendarMonth sx={{ fontSize: 40 }} />,
      color: '#ed6c02',
    },
    {
      title: 'ルール違反',
      value: summary?.violations?.length || 0,
      icon: <Warning sx={{ fontSize: 40 }} />,
      color: '#d32f2f',
    },
  ];

  if (summaryLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        ダッシュボード
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        {format(today, 'yyyy年MM月dd日')}
      </Typography>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        {statsCards.map((card) => (
          <Grid item xs={12} sm={6} md={3} key={card.title}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="text.secondary" gutterBottom>
                      {card.title}
                    </Typography>
                    <Typography variant="h4">{card.value}</Typography>
                  </Box>
                  <Box sx={{ color: card.color }}>{card.icon}</Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              本日のスケジュール概要
            </Typography>
            {summary && (
              <Box sx={{ mt: 2 }}>
                <Typography>総訪問件数: {summary.totalVisits}件</Typography>
                <Typography>完了: {summary.completedVisits}件</Typography>
                <Typography>
                  キャンセル: {summary.cancelledVisits}件
                </Typography>
                <Typography sx={{ mt: 2, fontWeight: 'bold' }}>
                  職員稼働状況
                </Typography>
                {summary.staffUtilization?.slice(0, 5).map((s: any) => (
                  <Box key={s.staffId} sx={{ mt: 1 }}>
                    <Typography>
                      {s.staffName}: {s.scheduledVisits}件 (
                      {s.totalWorkingHours.toFixed(1)}時間)
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              介護度別利用者数
            </Typography>
            {careLevelStats?.data && (
              <Box sx={{ mt: 2 }}>
                {Object.entries(careLevelStats.data).map(([level, count]) => (
                  <Box
                    key={level}
                    display="flex"
                    justifyContent="space-between"
                    sx={{ mb: 1 }}
                  >
                    <Typography>{level}:</Typography>
                    <Typography fontWeight="bold">{count as number}名</Typography>
                  </Box>
                ))}
              </Box>
            )}
          </Paper>
        </Grid>

        {summary?.violations && summary.violations.length > 0 && (
          <Grid item xs={12}>
            <Paper sx={{ p: 3, bgcolor: '#fff3e0' }}>
              <Typography variant="h6" gutterBottom color="error">
                ⚠️ ルール違反の警告
              </Typography>
              {summary.violations.map((violation: any, index: number) => (
                <Typography key={index} sx={{ mt: 1 }}>
                  [{violation.severity}] {violation.message}
                </Typography>
              ))}
            </Paper>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}
