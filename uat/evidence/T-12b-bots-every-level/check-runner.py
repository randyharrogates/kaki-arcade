import subprocess,os,signal,sys
out=sys.argv[1]
env=dict(os.environ, VITEST_MAX_WORKERS='2', PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN='false',KAKI_PORT_WEB='6280',KAKI_PORT_SIGNAL='6281',KAKI_PORT_UAT='6282')
with open('uat/evidence/T-12b-bots-every-level/'+out,'w') as f:
 p=subprocess.Popen(sys.argv[2:],stdout=f,stderr=subprocess.STDOUT,env=env,start_new_session=True)
 try: result=p.wait(timeout=1200)
 except subprocess.TimeoutExpired:
  os.killpg(p.pid,signal.SIGTERM); result=124
 f.write('\nCHECK_EXIT='+str(result)+'\n')
sys.exit(result)
