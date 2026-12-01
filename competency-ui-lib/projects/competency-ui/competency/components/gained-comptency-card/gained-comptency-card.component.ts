import { ChangeDetectorRef, Component, Input, OnInit, ViewEncapsulation } from '@angular/core';
import { forkJoin } from 'rxjs';
import { GainedService } from '../../services/gained.service';
import { RequestUtil } from '../../services/request-util';
import * as _ from 'lodash-es';
import { ActiveSummaryService } from '../../services/active-summary.service';
import { ConfigService } from '@aastrika_npmjs/comptency/entry-module';
@Component({
    selector: 'lib-gained-comptency-card',
    templateUrl: './gained-comptency-card.component.html',
    styleUrls: ['./gained-comptency-card.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
export class GainedComptencyCardComponent implements OnInit {
  @Input() language: string = '';
  requestUtil: any
  loading = false
  panelOpenState: Boolean = false;
  gainedproficencyData: any
  // selectedProficiencyIndex = -1;
  // selectedDisplayLevel = -1;
  selectedProficiencyIndex: number | null = null;
  selectedDisplayLevel: number | null = null;
  // public profileData: any
  // appLanguage: any
  noResultData:any = 'NO_DATA_DISPLAY_SELF_ASSESSMENT'
  
  // {
  //   'message': 'No data to display, please take self-assessment or pass courses to see data in the passbook',
  //   'messageHi': 'प्रदर्शित करने के लिए कोई डेटा नहीं है, कृपया पासबुक में डेटा देखने के लिए स्व-मूल्यांकन करें या कोर्स पास करें।'
  // }
  
  constructor(
    public gainedService: GainedService,
    public configService: ConfigService,
    public activeSummaryService: ActiveSummaryService,
    private cdr: ChangeDetectorRef
  ) {
    this.requestUtil = new RequestUtil()
  }

  ngOnInit() {
    
    if(!this.language){
      this.getUserDetails().subscribe(
        (res: any) => {
          this.language = res.profileDetails!.preferences ? res.profileDetails!.preferences!.language : 'en';
        })
    }
    this.loading = true
    const allEntity = this.getCompetencyEntities()
    const userPassbook = this.getAllUserPassbook()
    forkJoin([allEntity, userPassbook]).subscribe((res) => {
      const passbook = this.filterPassbook(res[1].result.content)
      const response = this.requestUtil.formatedGainedCompetency(res[0], passbook, this.language)
      this.gainedproficencyData = response
      // this.gainedproficencyData = this.dummyData
      if (this.gainedproficencyData) {
        let res: any = []
        _.forEach(this.gainedproficencyData, (competency: any) => {
          if (competency.competencyStoreData) {
            res.push(competency.competencyStoreData)
          }
        })
        this.gainedService.competencyData.next(res)
      }
      // if(this.gainedproficencyData && this.gainedproficencyData < 0){
      //   this.noResultData = {
      //     'message': 'No Data to Display, Please take self assessement or pass courses to see data in passbook'
      //   }
      // }
      this.loading = false
      this.cdr.detectChanges();
    })
  }

  /**
   * Keeps only the self-assessment records whose do_id is listed in config.passbookDoIds.
   * Course and other records are always kept, so course progress is never filtered out.
   * Competencies with no remaining record are removed.
   * Returns the passbook unchanged when no list is passed.
   */
  private filterPassbook(passbook: any[]): any[] {
    const doIds: string[] = this.configService.getConfig()?.passbookDoIds || []
    if (!doIds.length) {
      return passbook
    }
    const allowedIds = new Set(doIds)

    return _.map(passbook, (item: any) => {
      const competencies = _.mapValues(item.competencies, (competency: any) => ({
        ...competency,
        acquiredDetails: _.filter(competency.acquiredDetails,
          (detail: any) => detail.acquiredChannel !== 'selfAssessment' || allowedIds.has(detail.courseId))
      }))
      return {
        ...item,
        competencies: _.pickBy(competencies, (competency: any) => competency.acquiredDetails.length > 0)
      }
    })
  }

  getUserDetails() {
    const reqBody = {
      id: this.configService.getConfig().id
    }
    return this.activeSummaryService.getUserdetailsFromRegistry(reqBody)
  }

  private getAllUserPassbook() {
    let id = this.configService.getConfig().id
    const reqBody = {
      "request": {
        "typeName": "competency"
      }
    };
    return this.gainedService.fetchUserPassbook(reqBody,id)
  }

  /** competency entities from the FRAC entity search (replaces the old getAllEntity registry call) */
  private getCompetencyEntities() {
    return this.gainedService.fetchCompetencyEntities(this.language)
  }

  // selectLevel(selectedProficiencyIndex, selectedDisplayLevel) {
  //   if ((selectedProficiencyIndex === this.selectedProficiencyIndex) && (selectedDisplayLevel === -1 ||
  //     selectedDisplayLevel === this.selectedDisplayLevel)) {
  //     this.selectedProficiencyIndex = -1
  //   } else {
  //     this.selectedProficiencyIndex = selectedProficiencyIndex
  //   }
  //   this.selectedDisplayLevel = selectedDisplayLevel
  // }

  selectLevel(index: number, displayLevel: number | null) {
    const isSameIndex = this.selectedProficiencyIndex === index;
    const isSameLevel =
      displayLevel === null ||
      this.selectedDisplayLevel === displayLevel;

    if (isSameIndex && isSameLevel) {
      // collapse
      this.selectedProficiencyIndex = null;
      this.selectedDisplayLevel = null;
    } else {
      // expand
      this.selectedProficiencyIndex = index;
      this.selectedDisplayLevel = displayLevel;
    }
    this.cdr.detectChanges();
  }
}
