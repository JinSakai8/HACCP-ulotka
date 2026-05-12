// cleaning_report_screen.dart
//
// Raport Zużycia Środków Czystości — dark dashboard screen.
//
// Dependencies (pubspec.yaml):
//   fl_chart: ^0.68.0
//   google_fonts: ^6.2.1
//
// No state management — all data hardcoded for mockup purposes.

import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:fl_chart/fl_chart.dart';
import 'package:google_fonts/google_fonts.dart';

// ─────────────────────────────────────────────────────────────
// Design tokens
// ─────────────────────────────────────────────────────────────
class AppTokens {
  static const background = Color(0xFF121212);
  static const surface = Color(0xFF1E1E1E);
  static const copper = Color(0xFFD2661E);
  static const gold = Color(0xFFD4AF37);
  static const success = Color(0xFF2E7D32);
  static const error = Color(0xFFC62828);
  static const warning = Color(0xFFF9A825);

  static const text = Color(0xFFECECEC);
  static Color textDim = const Color(0xFFECECEC).withOpacity(0.62);
  static Color textFaint = const Color(0xFFECECEC).withOpacity(0.38);

  // Glassmorphism
  static const double blurSigma = 12.0;
  static Color glassFill = Colors.white.withOpacity(0.05);
  static Color glassBorder = Colors.white.withOpacity(0.15);
}

// ─────────────────────────────────────────────────────────────
// Models (mock)
// ─────────────────────────────────────────────────────────────
enum MovementType { usage, addStock }

class DailyTotals {
  final DateTime day;
  final double usage;
  final double delivery;
  const DailyTotals(this.day, this.usage, this.delivery);
}

class Movement {
  final String productName;
  final int qty; // signed: + = delivery, - = usage
  final MovementType type;
  final DateTime date;
  const Movement({
    required this.productName,
    required this.qty,
    required this.type,
    required this.date,
  });
}

// ─────────────────────────────────────────────────────────────
// Hardcoded mock data
// ─────────────────────────────────────────────────────────────
final List<DailyTotals> _dailyData = [
  DailyTotals(DateTime(2026, 4, 28), 6, 0),
  DailyTotals(DateTime(2026, 4, 29), 9, 0),
  DailyTotals(DateTime(2026, 4, 30), 4, 12),
  DailyTotals(DateTime(2026, 5, 1), 0, 0),
  DailyTotals(DateTime(2026, 5, 2), 3, 0),
  DailyTotals(DateTime(2026, 5, 3), 7, 0),
  DailyTotals(DateTime(2026, 5, 4), 5, 0),
  DailyTotals(DateTime(2026, 5, 5), 11, 0),
  DailyTotals(DateTime(2026, 5, 6), 8, 18),
  DailyTotals(DateTime(2026, 5, 7), 6, 0),
  DailyTotals(DateTime(2026, 5, 8), 14, 0),
  DailyTotals(DateTime(2026, 5, 9), 9, 0),
  DailyTotals(DateTime(2026, 5, 10), 7, 0),
  DailyTotals(DateTime(2026, 5, 11), 12, 4),
];

final List<Movement> _movements = [
  Movement(productName: 'Płyn do mycia podłóg Domestos 5L', qty: -3, type: MovementType.usage,    date: DateTime(2026, 5, 11)),
  Movement(productName: 'Rękawice nitrylowe M (op. 100 szt.)', qty: -2, type: MovementType.usage, date: DateTime(2026, 5, 11)),
  Movement(productName: 'Mydło w pianie antybakteryjne 1L', qty: 24, type: MovementType.addStock, date: DateTime(2026, 5, 11)),
  Movement(productName: 'Ręczniki papierowe Z-Z (karton)', qty: -4, type: MovementType.usage,     date: DateTime(2026, 5, 10)),
  Movement(productName: 'Płyn do dezynfekcji powierzchni 5L', qty: -1, type: MovementType.usage,  date: DateTime(2026, 5, 10)),
  Movement(productName: 'Worki na śmieci 120L (rolka 25 szt.)', qty: -6, type: MovementType.usage, date: DateTime(2026, 5, 9)),
  Movement(productName: 'Pasta do szorowania Cif 750ml', qty: -2, type: MovementType.usage,       date: DateTime(2026, 5, 8)),
  Movement(productName: 'Odkamieniacz do zmywarki 1kg', qty: 12, type: MovementType.addStock,     date: DateTime(2026, 5, 6)),
];

// ─────────────────────────────────────────────────────────────
// Screen
// ─────────────────────────────────────────────────────────────
class CleaningReportScreen extends StatelessWidget {
  const CleaningReportScreen({super.key});

  // 30-day rollups
  int get _usageCount30d => 47;
  int get _deliveryCount30d => 18;
  int get _productsCount => 12;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTokens.background,
      extendBodyBehindAppBar: false,
      appBar: AppBar(
        backgroundColor: AppTokens.background,
        elevation: 0,
        scrolledUnderElevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.chevron_left, color: AppTokens.text),
          onPressed: () => Navigator.maybePop(context),
        ),
        title: Text(
          'Raport Zużycia',
          style: GoogleFonts.workSans(
            color: AppTokens.text,
            fontSize: 20,
            fontWeight: FontWeight.w600,
            letterSpacing: -0.2,
          ),
        ),
        actions: [
          IconButton(
            icon: Icon(Icons.more_vert, color: AppTokens.textDim),
            onPressed: () {},
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton(
        backgroundColor: AppTokens.copper,
        foregroundColor: Colors.white,
        elevation: 8,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
        onPressed: () {},
        child: const Icon(Icons.add, size: 26),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(16, 4, 16, 28),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _buildHeaderCard(),
            const SizedBox(height: 22),
            _SectionTitle('ZUŻYCIE DZIENNE (14 DNI)'),
            const SizedBox(height: 12),
            _buildChartCard(),
            const SizedBox(height: 22),
            _SectionTitle('HISTORIA RUCHÓW'),
            const SizedBox(height: 12),
            ..._movements.map(_buildMovementRow),
          ],
        ),
      ),
    );
  }

  // ── Header summary card (3 stat chips) ────────────────────
  Widget _buildHeaderCard() {
    return GlassmorphismCard(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'PODSUMOWANIE · OSTATNIE 30 DNI',
            style: GoogleFonts.workSans(
              fontSize: 10,
              letterSpacing: 1.8,
              color: AppTokens.textFaint,
              fontWeight: FontWeight.w500,
            ),
          ),
          const SizedBox(height: 14),
          Row(
            children: [
              Expanded(child: _StatChip(
                label: 'Zużycia 30d',
                value: _usageCount30d.toString(),
                unit: 'ruchów',
                color: AppTokens.error,
              )),
              const SizedBox(width: 10),
              Expanded(child: _StatChip(
                label: 'Dostawy 30d',
                value: _deliveryCount30d.toString(),
                unit: 'ruchów',
                color: AppTokens.success,
              )),
              const SizedBox(width: 10),
              Expanded(child: _StatChip(
                label: 'Produkty',
                value: _productsCount.toString(),
                unit: 'SKU',
                color: AppTokens.copper,
              )),
            ],
          ),
        ],
      ),
    );
  }

  // ── Bar chart card ────────────────────────────────────────
  Widget _buildChartCard() {
    return GlassmorphismCard(
      padding: const EdgeInsets.fromLTRB(12, 14, 12, 12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 4),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  children: [
                    _LegendDot(color: AppTokens.error, label: 'Zużycie'),
                    const SizedBox(width: 14),
                    _LegendDot(color: AppTokens.success, label: 'Dostawa'),
                  ],
                ),
                Text(
                  'SZT/DZIEŃ',
                  style: GoogleFonts.workSans(
                    fontSize: 10,
                    letterSpacing: 1.4,
                    color: AppTokens.textFaint,
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          SizedBox(height: 200, child: _UsageBarChart(data: _dailyData)),
        ],
      ),
    );
  }

  // ── Movement list row ─────────────────────────────────────
  Widget _buildMovementRow(Movement m) {
    final isAdd = m.type == MovementType.addStock;
    final qtyColor = isAdd ? const Color(0xFF7CC47F) : const Color(0xFFFF6B6B);
    final badgeBg = isAdd
        ? AppTokens.success.withOpacity(0.16)
        : AppTokens.error.withOpacity(0.16);
    final badgeBorder = isAdd
        ? AppTokens.success.withOpacity(0.35)
        : AppTokens.error.withOpacity(0.35);

    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: GlassmorphismCard(
        padding: const EdgeInsets.fromLTRB(12, 12, 14, 12),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.center,
          children: [
            // Leading icon
            Container(
              width: 36, height: 36,
              decoration: BoxDecoration(
                color: Colors.white.withOpacity(0.04),
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: Colors.white.withOpacity(0.06)),
              ),
              child: Icon(
                isAdd ? Icons.south_west_rounded : Icons.north_east_rounded,
                color: qtyColor, size: 18,
              ),
            ),
            const SizedBox(width: 12),
            // Name + meta row
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    m.productName,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: GoogleFonts.workSans(
                      fontSize: 14,
                      fontWeight: FontWeight.w500,
                      color: AppTokens.text,
                      height: 1.25,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Row(
                    children: [
                      // Type badge
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 3),
                        decoration: BoxDecoration(
                          color: badgeBg,
                          borderRadius: BorderRadius.circular(5),
                          border: Border.all(color: badgeBorder),
                        ),
                        child: Text(
                          isAdd ? 'DOSTAWA' : 'ZUŻYCIE',
                          style: GoogleFonts.workSans(
                            fontSize: 9.5,
                            fontWeight: FontWeight.w700,
                            letterSpacing: 1.0,
                            color: qtyColor,
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      // Date
                      Text(
                        _fmtDayMonth(m.date),
                        style: GoogleFonts.jetBrainsMono(
                          fontSize: 10.5,
                          color: AppTokens.textFaint,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            // ±quantity, bold
            const SizedBox(width: 8),
            Text(
              (m.qty > 0 ? '+' : '') + m.qty.toString(),
              style: GoogleFonts.workSans(
                fontSize: 16,
                fontWeight: FontWeight.w700,
                color: qtyColor,
                letterSpacing: -0.2,
                fontFeatures: const [FontFeature.tabularFigures()],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// ─────────────────────────────────────────────────────────────
// Reusable: GlassmorphismCard (BackdropFilter + fill + border)
// ─────────────────────────────────────────────────────────────
class GlassmorphismCard extends StatelessWidget {
  final Widget child;
  final EdgeInsetsGeometry padding;
  final double radius;
  const GlassmorphismCard({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(16),
    this.radius = 18,
  });

  @override
  Widget build(BuildContext context) {
    return ClipRRect(
      borderRadius: BorderRadius.circular(radius),
      child: BackdropFilter(
        filter: ImageFilter.blur(
          sigmaX: AppTokens.blurSigma,
          sigmaY: AppTokens.blurSigma,
        ),
        child: Container(
          decoration: BoxDecoration(
            color: AppTokens.glassFill,
            borderRadius: BorderRadius.circular(radius),
            border: Border.all(color: AppTokens.glassBorder, width: 1),
          ),
          padding: padding,
          child: child,
        ),
      ),
    );
  }
}

// ─────────────────────────────────────────────────────────────
// Stat chip
// ─────────────────────────────────────────────────────────────
class _StatChip extends StatelessWidget {
  final String label;
  final String value;
  final String unit;
  final Color color;
  const _StatChip({
    required this.label,
    required this.value,
    required this.unit,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.fromLTRB(12, 12, 12, 12),
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.03),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: Colors.white.withOpacity(0.08)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 8, height: 8,
            decoration: BoxDecoration(
              color: color,
              shape: BoxShape.circle,
              boxShadow: [BoxShadow(color: color.withOpacity(0.4), blurRadius: 6, spreadRadius: 1)],
            ),
          ),
          const SizedBox(height: 8),
          Text(
            label.toUpperCase(),
            style: GoogleFonts.workSans(
              fontSize: 10.5,
              fontWeight: FontWeight.w500,
              letterSpacing: 0.8,
              color: AppTokens.textDim,
              height: 1.2,
            ),
          ),
          const SizedBox(height: 6),
          Text(
            value,
            style: GoogleFonts.workSans(
              fontSize: 26,
              fontWeight: FontWeight.w700,
              color: color,
              letterSpacing: -0.5,
              height: 1.0,
              fontFeatures: const [FontFeature.tabularFigures()],
            ),
          ),
          const SizedBox(height: 4),
          Text(
            unit,
            style: GoogleFonts.jetBrainsMono(
              fontSize: 11,
              color: AppTokens.textFaint,
            ),
          ),
        ],
      ),
    );
  }
}

// ─────────────────────────────────────────────────────────────
// Section title
// ─────────────────────────────────────────────────────────────
class _SectionTitle extends StatelessWidget {
  final String text;
  const _SectionTitle(this.text);

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 4),
      child: Row(
        children: [
          Text(
            text,
            style: GoogleFonts.workSans(
              fontSize: 10.5,
              fontWeight: FontWeight.w500,
              letterSpacing: 1.8,
              color: AppTokens.textDim,
            ),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Container(
              height: 1,
              decoration: BoxDecoration(
                gradient: LinearGradient(colors: [
                  Colors.white.withOpacity(0.10),
                  Colors.transparent,
                ]),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

// ─────────────────────────────────────────────────────────────
// Legend dot
// ─────────────────────────────────────────────────────────────
class _LegendDot extends StatelessWidget {
  final Color color;
  final String label;
  const _LegendDot({required this.color, required this.label});

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Container(
          width: 10, height: 10,
          decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(3)),
        ),
        const SizedBox(width: 6),
        Text(
          label,
          style: GoogleFonts.workSans(
            fontSize: 11,
            color: AppTokens.textDim,
            fontWeight: FontWeight.w500,
          ),
        ),
      ],
    );
  }
}

// ─────────────────────────────────────────────────────────────
// fl_chart grouped bar chart — red usage + green delivery per day
// ─────────────────────────────────────────────────────────────
class _UsageBarChart extends StatelessWidget {
  final List<DailyTotals> data;
  const _UsageBarChart({required this.data});

  @override
  Widget build(BuildContext context) {
    final maxY = 20.0;
    return BarChart(
      BarChartData(
        alignment: BarChartAlignment.spaceBetween,
        maxY: maxY,
        groupsSpace: 6,
        barTouchData: BarTouchData(
          enabled: true,
          touchTooltipData: BarTouchTooltipData(
            getTooltipColor: (_) => AppTokens.surface,
            tooltipRoundedRadius: 8,
            tooltipPadding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
            getTooltipItem: (group, gi, rod, ri) {
              final isUsage = ri == 0;
              return BarTooltipItem(
                '${isUsage ? 'Zużycie' : 'Dostawa'}: ${rod.toY.toInt()}',
                GoogleFonts.workSans(
                  color: isUsage ? const Color(0xFFFF6B6B) : const Color(0xFF7CC47F),
                  fontSize: 11,
                  fontWeight: FontWeight.w600,
                ),
              );
            },
          ),
        ),
        gridData: FlGridData(
          show: true,
          drawVerticalLine: false,
          horizontalInterval: 5,
          getDrawingHorizontalLine: (v) => FlLine(
            color: Colors.white.withOpacity(0.04),
            strokeWidth: 1,
          ),
        ),
        borderData: FlBorderData(show: false),
        titlesData: FlTitlesData(
          show: true,
          topTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
          rightTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
          leftTitles: AxisTitles(
            sideTitles: SideTitles(
              showTitles: true,
              reservedSize: 28,
              interval: 5,
              getTitlesWidget: (value, meta) => Padding(
                padding: const EdgeInsets.only(right: 6),
                child: Text(
                  value.toInt().toString(),
                  style: GoogleFonts.jetBrainsMono(
                    fontSize: 9,
                    color: AppTokens.textFaint,
                  ),
                ),
              ),
            ),
          ),
          bottomTitles: AxisTitles(
            sideTitles: SideTitles(
              showTitles: true,
              reservedSize: 22,
              interval: 1,
              getTitlesWidget: (value, meta) {
                final i = value.toInt();
                if (i < 0 || i >= data.length) return const SizedBox.shrink();
                // Label every other day to avoid crowding
                if (i % 2 != 0 && i != data.length - 1) return const SizedBox.shrink();
                final isToday = i == data.length - 1;
                return Padding(
                  padding: const EdgeInsets.only(top: 6),
                  child: Text(
                    _fmtDayMonth(data[i].day),
                    style: GoogleFonts.jetBrainsMono(
                      fontSize: 8.5,
                      color: isToday ? AppTokens.copper : AppTokens.textFaint,
                      fontWeight: isToday ? FontWeight.w600 : FontWeight.w400,
                    ),
                  ),
                );
              },
            ),
          ),
        ),
        barGroups: List.generate(data.length, (i) {
          final d = data[i];
          return BarChartGroupData(
            x: i,
            barsSpace: 2,
            barRods: [
              BarChartRodData(
                toY: d.usage,
                width: 7,
                borderRadius: const BorderRadius.vertical(top: Radius.circular(2)),
                gradient: const LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [Color(0xFFE03A3A), AppTokens.error],
                ),
              ),
              BarChartRodData(
                toY: d.delivery,
                width: 7,
                borderRadius: const BorderRadius.vertical(top: Radius.circular(2)),
                gradient: const LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [Color(0xFF3FA844), AppTokens.success],
                ),
              ),
            ],
          );
        }),
      ),
    );
  }
}

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────
String _fmtDayMonth(DateTime d) =>
    '${d.day.toString().padLeft(2, '0')}.${d.month.toString().padLeft(2, '0')}';

// ─────────────────────────────────────────────────────────────
// Optional: standalone app entry to preview this screen
// ─────────────────────────────────────────────────────────────
void main() {
  runApp(MaterialApp(
    debugShowCheckedModeBanner: false,
    theme: ThemeData.dark().copyWith(
      scaffoldBackgroundColor: AppTokens.background,
      colorScheme: const ColorScheme.dark(
        primary: AppTokens.copper,
        secondary: AppTokens.gold,
        surface: AppTokens.surface,
        error: AppTokens.error,
      ),
    ),
    home: const CleaningReportScreen(),
  ));
}
