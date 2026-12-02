import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ConfigService } from '@aastrika_npmjs/comptency/entry-module';
import * as _ from 'lodash';

@Component({
    selector: 'lib-competency-accordion',
    templateUrl: './competency-accordion.component.html',
    styleUrls: ['./competency-accordion.component.scss'],
    standalone: false
})
export class CompetencyAccordionComponent implements OnInit {
  @Input() competencyList: any
  @Input() assessmentData: any
  @Input() assessBtnType: any
  /** Hidden only when config.competencyLibConfig.showViewCourse is false */
  showViewCourse = true
  constructor(
    private router: Router,
    private configService: ConfigService,
  ) { }

  ngOnInit() {
    this.showViewCourse = this.configService.getConfig()?.competencyLibConfig?.showViewCourse !== false
    // console.log("list",this.competencyList)
  }

  viewCourses(data){
   // console.log("viewer data ", data)

    if (data) {
      let id = data.id ? data.id : data.assessmentData.competencyID
      this.router.navigate(['/app/search'], {
        queryParams: { q: [
          `${id}-1`,
          `${id}-2`,
          `${id}-3`,
          `${id}-4`,
          `${id}-5`
        ] , 
        competency: true,
        redirect: 'app/user/competency'
      },
        queryParamsHandling: 'merge',
      })
      
    }
  }
  startSelfAssesment(data){
    // console.log("query data ", data)
    this.router.navigate([`app/user/self-assessment`], { queryParams: data }) 
  }
}
