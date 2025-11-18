import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  Box,
  Button,
  Typography,
  Paper,
  FormControlLabel,
  Checkbox,
  Grid,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  Divider,
} from '@mui/material';
import { Refresh, CheckCircle } from '@mui/icons-material';
import { scheduleApi, staffApi, clientApi } from '../services/api';
import { format } from 'date-fns';

export default function OptimizationPage() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [constraints, setConstraints] = useState({
    respectStaffPreferences: true,
    respectClientPreferences: true,
    minimizeTravelTime: true,
    balanceWorkload: true,
    prioritizeCompatibility: true,
  });

  const [optimizationResult, setOptimizationResult] = useState<any>(null);

  const { data: staffData } = useQuery({
    queryKey: ['staff'],
    queryFn: () => staffApi.getAll(true),
  });

  const { data: clientData } = useQuery({
    queryKey: ['clients'],
    queryFn: () => clientApi.getAll(true),
  });

  const staff = staffData?.data || [];
  const clients = clientData?.data || [];

  const optimizeMutation = useMutation({
    mutationFn: (data: any) => scheduleApi.optimize(data),
    onSuccess: (data) => {
      setOptimizationResult(data.data);
    },
  });

  const handleOptimize = () => {
    const request = {
      date: selectedDate,
      staffIds: staff.map((s: any) => s.id),
      clientIds: clients.map((c: any) => c.id),
      constraints,
    };

    optimizeMutation.mutate(request);
  };

  const handleReassignment = () => {
    // 欠員時の再割り当てデモ
    const request = {
      absentStaffId: staff[0]?.id,
      date: selectedDate,
      reason: 'デモ: 急な体調不良',
      urgency: 'HIGH',
    };

    scheduleApi.reassign(request).then((data) => {
      alert(`再割り当て完了:\n自動割当: ${data.data.autoAssignedCount}件\n手動確認必要: ${data.data.manualReviewCount}件\n対応不可: ${data.data.impossibleCount}件`);
    });
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        スケジュール最適化
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              最適化設定
            </Typography>

            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                対象日
              </Typography>
              <input
                type="date"
                value={format(selectedDate, 'yyyy-MM-dd')}
                onChange={(e) => setSelectedDate(new Date(e.target.value))}
                style={{
                  padding: '10px',
                  fontSize: '16px',
                  borderRadius: '4px',
                  border: '1px solid #ccc',
                  width: '100%',
                }}
              />
            </Box>

            <Box sx={{ mt: 3 }}>
              <Typography variant="subtitle2" gutterBottom>
                最適化条件
              </Typography>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={constraints.respectStaffPreferences}
                    onChange={(e) =>
                      setConstraints({
                        ...constraints,
                        respectStaffPreferences: e.target.checked,
                      })
                    }
                  />
                }
                label="職員の希望を尊重"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={constraints.respectClientPreferences}
                    onChange={(e) =>
                      setConstraints({
                        ...constraints,
                        respectClientPreferences: e.target.checked,
                      })
                    }
                  />
                }
                label="利用者の希望を尊重"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={constraints.minimizeTravelTime}
                    onChange={(e) =>
                      setConstraints({
                        ...constraints,
                        minimizeTravelTime: e.target.checked,
                      })
                    }
                  />
                }
                label="移動時間を最小化"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={constraints.balanceWorkload}
                    onChange={(e) =>
                      setConstraints({
                        ...constraints,
                        balanceWorkload: e.target.checked,
                      })
                    }
                  />
                }
                label="業務量を均等化"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={constraints.prioritizeCompatibility}
                    onChange={(e) =>
                      setConstraints({
                        ...constraints,
                        prioritizeCompatibility: e.target.checked,
                      })
                    }
                  />
                }
                label="相性を優先"
              />
            </Box>

            <Button
              variant="contained"
              fullWidth
              startIcon={<Refresh />}
              onClick={handleOptimize}
              disabled={optimizeMutation.isPending}
              sx={{ mt: 3 }}
            >
              {optimizeMutation.isPending ? '最適化中...' : '最適化を実行'}
            </Button>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" gutterBottom>
              欠員対応
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              急な欠員が発生した際の再割り当てをシミュレーション
            </Typography>
            <Button
              variant="outlined"
              fullWidth
              onClick={handleReassignment}
              sx={{ mt: 2 }}
            >
              再割り当てテスト
            </Button>
          </Paper>
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              最適化結果
            </Typography>

            {optimizeMutation.isPending && (
              <Box display="flex" justifyContent="center" py={4}>
                <CircularProgress />
              </Box>
            )}

            {optimizeMutation.isError && (
              <Alert severity="error" sx={{ mt: 2 }}>
                最適化に失敗しました
              </Alert>
            )}

            {optimizationResult && (
              <Box sx={{ mt: 2 }}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} md={3}>
                    <Card>
                      <CardContent>
                        <Typography color="text.secondary" gutterBottom>
                          最適化スコア
                        </Typography>
                        <Typography variant="h4">
                          {optimizationResult.score.toFixed(0)}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Card>
                      <CardContent>
                        <Typography color="text.secondary" gutterBottom>
                          スケジュール数
                        </Typography>
                        <Typography variant="h4">
                          {optimizationResult.schedules.length}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Card>
                      <CardContent>
                        <Typography color="text.secondary" gutterBottom>
                          総移動時間
                        </Typography>
                        <Typography variant="h4">
                          {optimizationResult.metrics.totalTravelTime.toFixed(0)}分
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Card>
                      <CardContent>
                        <Typography color="text.secondary" gutterBottom>
                          相性スコア
                        </Typography>
                        <Typography variant="h4">
                          {optimizationResult.metrics.compatibilityScore.toFixed(0)}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>

                <Alert severity="success" icon={<CheckCircle />} sx={{ mt: 3 }}>
                  最適化が完了しました。{optimizationResult.schedules.length}
                  件のスケジュールが生成されました。
                </Alert>

                {optimizationResult.metrics.violations.length > 0 && (
                  <Alert severity="warning" sx={{ mt: 2 }}>
                    {optimizationResult.metrics.violations.length}
                    件のルール違反が検出されました
                  </Alert>
                )}
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
