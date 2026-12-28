// Baut familientopf.html: alles in einer Datei
import {readFileSync,writeFileSync} from 'node:fs';
writeFileSync('familientopf.html',readFileSync('index.html','utf8').replace(/<script src="([\w.-]+)"><\/script>/g,(_,f)=>'<script>'+readFileSync(f,'utf8')+'</script>'));
