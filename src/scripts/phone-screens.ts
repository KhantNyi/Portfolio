import { display } from './product-screens';

// Illustrative screens for the two chapters after the dashboard.
export function phoneScreens() {
  return ['Quick Add', 'Forecast'].map((name, i) => {
    const { canvas, panel, text } = display(360, 760);
    const orange = '#ed6237', ink = '#241c19', gray = '#816f69';
    panel(0, 0, 360, 760, 0, '#fff7ee');
    panel(126, 12, 108, 30, 15, '#100f0e');
    text('9:41', 40, 31, 14, 680);
    panel(293, 21, 24, 12, 3, ink);
    text(name, 24, 100, 31, 720);
    panel(18, 135, 324, 176, 24, '#fff');
    text(i ? 'Projected this month' : 'Expense', 38, 175, 17, 550, gray);
    text(i ? '฿15,700' : '฿85', 36, 235, 50, 680);
    if (i) {
      panel(38, 265, 284, 13, 6, '#ffddbc');
      panel(38, 265, 190, 13, 6, orange);
      panel(184, 265, 48, 13, 0, '#975542');
      text('The breakdown', 24, 370, 22, 650);
      ['Spent so far', 'Bills still due', 'Estimated spending'].forEach((title, k) => {
        const y = 414 + k * 66;
        panel(24, y, 14, 14, 5, [orange, '#975542', '#ffbd82'][k]);
        text(title, 51, y + 14, 17);
        text(['฿8,100', '฿2,600', '฿5,000'][k], 335, y + 14, 18, 650, ink, 'right');
      });
      text('Based on 3 months of history', 24, 625, 16, 550, gray);
    } else {
      text('Today  ·  Cash', 38, 280, 17, 550, gray);
      text('Category', 24, 366, 21, 650);
      text('Subcategory', 24, 515, 21, 650);
      ['Food', 'Travel', 'Home', 'Coffee', 'Lunch', 'Snacks'].forEach((title, k) => {
        const x = 22 + k % 3 * 108, y = k < 3 ? 390 : 540;
        panel(x, y, 98, 53, 26, k % 3 === 0 ? '#ffddbc' : '#fff');
        text(title, x + 49, y + 33, 17, 600, ink, 'center');
      });
    }
    panel(24, 661, 312, 53, 27, orange);
    text(i ? 'View report' : 'Save expense', 180, 695, 18, 650, '#fff', 'center');
    panel(120, 746, 120, 5, 3, ink);
    return canvas;
  });
}
