import { jsPDF } from 'jspdf'

export function generateWeatherPDF(reportData, filename) {
  try {
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'pt',
      format: 'a4',
    })

    // Colors
    const bgColor = '#0f172a' // slate-900
    const cardColor = '#1e293b' // slate-800
    const accentColor = '#60a5fa' // blue-400
    const textColor = '#ffffff'
    const mutedColor = '#94a3b8' // slate-400

    reportData.forEach((day, index) => {
      if (index > 0) pdf.addPage()

      // Draw Background
      pdf.setFillColor(bgColor)
      pdf.rect(0, 0, 595.28, 841.89, 'F')

      // Header
      pdf.setTextColor(accentColor)
      pdf.setFontSize(24)
      pdf.setFont('helvetica', 'bold')
      pdf.text('SkyWatch Daily Report', 40, 60)

      pdf.setTextColor(textColor)
      pdf.setFontSize(14)
      pdf.setFont('helvetica', 'normal')
      pdf.text(`Location: ${day.cityName}, ${day.country}`, 40, 85)

      // Right Side Header
      pdf.setTextColor(mutedColor)
      pdf.setFontSize(10)
      pdf.text(`Generated: ${new Date().toLocaleDateString()}`, 555, 60, { align: 'right' })
      pdf.text(`Date: ${day.date}`, 555, 75, { align: 'right' })

      // Line
      pdf.setDrawColor('#334155')
      pdf.line(40, 110, 555, 110)

      // Daily Overview Card
      pdf.setFillColor(cardColor)
      pdf.roundedRect(40, 140, 515, 240, 10, 10, 'F')

      pdf.setTextColor(textColor)
      pdf.setFontSize(18)
      pdf.setFont('helvetica', 'bold')
      pdf.text(`Weather Summary for ${day.date.split(',')[0]}`, 60, 175)
      
      pdf.setDrawColor('#475569')
      pdf.line(60, 185, 535, 185)

      // Metrics
      pdf.setFontSize(12)
      pdf.setFont('helvetica', 'normal')
      
      // Row 1
      pdf.setTextColor(mutedColor)
      pdf.text('Condition', 60, 220)
      pdf.setTextColor(textColor)
      pdf.setFontSize(22)
      pdf.text(day.condition, 60, 245)

      pdf.setFontSize(12)
      pdf.setTextColor(mutedColor)
      pdf.text('Temperature (Min/Max)', 300, 220)
      pdf.setTextColor(textColor)
      pdf.setFontSize(22)
      pdf.text(`${day.tempMin}°C / ${day.tempMax}°C`, 300, 245)

      // Row 2
      pdf.setFontSize(12)
      pdf.setTextColor(mutedColor)
      pdf.text('Humidity', 60, 290)
      pdf.setTextColor(textColor)
      pdf.setFontSize(18)
      pdf.text(`${day.humidity}%`, 60, 310)

      pdf.setFontSize(12)
      pdf.setTextColor(mutedColor)
      pdf.text('Wind Speed', 300, 290)
      pdf.setTextColor(textColor)
      pdf.setFontSize(18)
      pdf.text(`${day.windSpeed} m/s`, 300, 310)

      // Row 3
      pdf.setFontSize(12)
      pdf.setTextColor(mutedColor)
      pdf.text('Sunrise - Sunset', 60, 350)
      pdf.setTextColor(textColor)
      pdf.setFontSize(16)
      pdf.text(`${day.sunrise} - ${day.sunset}`, 60, 365)

      pdf.setFontSize(12)
      pdf.setTextColor(mutedColor)
      pdf.text('Air Quality (AQI)', 300, 350)
      pdf.setTextColor(textColor)
      pdf.setFontSize(16)
      pdf.text(day.aqi.toString(), 300, 365)
    })

    pdf.save(filename)
  } catch (err) {
    alert(`PDF Export Error: ${err.message}`)
    throw err
  }
}
