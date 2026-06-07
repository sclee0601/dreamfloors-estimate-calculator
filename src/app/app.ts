import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WorkItem, LineItem, Grade, Estimate } from './models/estimate.model';
import { WORK_ITEMS, CATEGORIES } from './models/work-items.data';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  readonly categories = CATEGORIES;
  readonly workItems = WORK_ITEMS;

  estimate: Estimate = {
    title: 'Home Improvement Estimate',
    clientName: '',
    address: '',
    date: new Date().toISOString().split('T')[0],
    items: [],
  };

  selectedCategory = 'Flooring';
  activeTab: 'build' | 'summary' = 'build';

  // Temp item being added
  selectedWorkItem: WorkItem | null = null;
  tempQuantity = 0;
  tempGrade: Grade = 'standard';
  tempCustomPrice = 0;
  tempNotes = '';

  get filteredItems(): WorkItem[] {
    return this.workItems.filter(i => i.category === this.selectedCategory);
  }

  selectWorkItem(item: WorkItem): void {
    this.selectedWorkItem = item;
    this.tempGrade = 'standard';
    this.tempQuantity = 0;
    this.tempCustomPrice = 0;
    this.tempNotes = '';
  }

  getMaterial(item: WorkItem, grade: Grade) {
    return item.materials.find(m => m.grade === grade) ?? item.materials[0];
  }

  getEffectivePrice(item: WorkItem, grade: Grade, customPrice = 0): number {
    if (grade === 'custom') return customPrice;
    return this.getMaterial(item, grade).pricePerSqft;
  }

  lineTotal(line: LineItem): number {
    const price = line.grade === 'custom' ? (line.customPrice ?? 0) : this.getMaterial(line.workItem, line.grade).pricePerSqft;
    return (price + line.workItem.laborPerUnit) * line.quantity;
  }

  tempTotal(): number {
    if (!this.selectedWorkItem || !this.tempQuantity) return 0;
    const price = this.getEffectivePrice(this.selectedWorkItem, this.tempGrade, this.tempCustomPrice);
    return (price + this.selectedWorkItem.laborPerUnit) * this.tempQuantity;
  }

  addItem(): void {
    if (!this.selectedWorkItem || this.tempQuantity <= 0) return;
    this.estimate.items.push({
      workItem: this.selectedWorkItem,
      quantity: this.tempQuantity,
      grade: this.tempGrade,
      customPrice: this.tempGrade === 'custom' ? this.tempCustomPrice : undefined,
      notes: this.tempNotes,
    });
    this.selectedWorkItem = null;
    this.tempQuantity = 0;
    this.tempCustomPrice = 0;
  }

  removeItem(index: number): void {
    this.estimate.items.splice(index, 1);
  }

  get subtotal(): number {
    return this.estimate.items.reduce((sum, l) => sum + this.lineTotal(l), 0);
  }

  readonly taxRegions = [
    { label: 'Virginia (General)', rate: 0.053 },
    { label: 'Northern Virginia / Hampton Roads', rate: 0.06 },
  ];
  selectedTaxRegion = this.taxRegions[0];

  get tax(): number {
    // Virginia: tax on materials only, labor is exempt
    return this.materialTotal * this.selectedTaxRegion.rate;
  }

  get total(): number {
    return this.subtotal + this.tax;
  }

  get materialTotal(): number {
    return this.estimate.items.reduce((sum, l) => {
      const price = l.grade === 'custom' ? (l.customPrice ?? 0) : this.getMaterial(l.workItem, l.grade).pricePerSqft;
      return sum + price * l.quantity;
    }, 0);
  }

  get laborTotal(): number {
    return this.estimate.items.reduce((sum, l) => {
      return sum + l.workItem.laborPerUnit * l.quantity;
    }, 0);
  }

  formatCurrency(val: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  }

  printEstimate(): void {
    window.print();
  }
}
