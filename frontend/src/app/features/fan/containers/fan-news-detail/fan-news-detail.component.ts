import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FanFacade } from '../../fan.facade';

@Component({
  selector: 'app-fan-news-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  providers: [DatePipe],
  templateUrl: './fan-news-detail.component.html',
  styleUrls: ['./fan-news-detail.component.scss']
})
export class FanNewsDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private facade = inject(FanFacade);

  vm = this.facade.vm;

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.facade.loadNewsById(+id);
    }
  }
}
