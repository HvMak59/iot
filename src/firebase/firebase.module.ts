import { Module } from '@nestjs/common';
import { OrgModule } from 'src/org/org.module';
import { FirebaseController } from './firebase-controller';
import { FirebaseService } from './firebase.service';
import { CacheMappingModule } from 'src/cache-maps/cache-maps.module';

@Module({
  imports: [OrgModule, CacheMappingModule],
  controllers: [FirebaseController],
  providers: [FirebaseService],
  exports: [FirebaseService],
})
export class FirebaseModule { }
